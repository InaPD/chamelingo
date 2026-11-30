/**
 * Camelingo quiz AI: the only place that talks to Claude.
 * Runs inside Supabase Edge Functions (Deno) and in scripts/try-pages.ts (Node),
 * so it imports nothing runtime-specific. Two steps:
 *   1. analyzePages: read the photographed pages once (vision) → page text, subject, grade, warnings.
 *   2. generateQuiz: write tasks from the stored page text (text only, cheap to redo with a new mix).
 * Every task then passes deterministic answer checks; failures are dropped and counted.
 */
import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'

/** Model is configurable so the Haiku / Sonnet / Opus choice can be made on real pages. */
export const DEFAULT_MODEL = 'claude-opus-5-5'

export type ImageInput = { mediaType: 'image/jpeg' | 'image/png' | 'image/webp'; base64: string }

// ---------- Step 1: analyze pages ----------

const PageAnalysis = z.object({
  readable: z.boolean().describe('False if there is no learning content to quiz on (drawing, blank page, cover, unreadable photo).'),
  unreadableReason: z.string().describe('Short parent-facing reason when readable is false, else empty string.'),
  language: z.string().describe('Language of the page text, as an English name, e.g. "Macedonian".'),
  subject: z.enum(['science', 'maths', 'language', 'history', 'other']),
  grade: z.string().describe('Best guess of school grade, e.g. "Grade 3". Empty string if unknown.'),
  title: z.string().describe('Short quiz title from the page heading, in the page language.'),
  topics: z.array(z.string()).describe('2 to 4 short topic tags, in the page language.'),
  suggestedTypes: z.array(z.enum(['multipleChoice', 'trueFalse', 'matchPairs', 'fillBlank'])).describe('Task types that suit this content.'),
  warnings: z.array(z.string()).describe('Parent-facing issues, e.g. "Page 2 is a bit blurry. Questions may skip it." Empty if none.'),
  pages: z.array(z.object({ page: z.number().int(), text: z.string().describe('All learning text on this page, transcribed faithfully in the original language. Describe diagrams briefly in [brackets].') })),
})
export type PageAnalysis = z.infer<typeof PageAnalysis>

const ANALYZE_SYSTEM = `You read photos of children's school textbook pages for an app that turns them into quizzes for 6 to 12 year olds.
Transcribe the learning content faithfully, in the page's own language. Do not translate and do not add facts that are not on the page.
Ignore page numbers, headers, footers and decorations. If a photo is blurry, cut off or upside down, transcribe what you can and add a short warning for the parent.`

export async function analyzePages(client: Anthropic, images: ImageInput[], model = DEFAULT_MODEL): Promise<PageAnalysis> {
  const content: Anthropic.Beta.BetaContentBlockParam[] = images.flatMap((img, i) => [
    { type: 'text' as const, text: `Page ${i + 1}:` },
    { type: 'image' as const, source: { type: 'base64' as const, media_type: img.mediaType, data: img.base64 } },
  ])
  content.push({ type: 'text', text: 'Read these textbook pages and fill in the analysis.' })

  const res = await client.beta.messages.parse({
    model,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: betaZodOutputFormat(PageAnalysis) },
    system: ANALYZE_SYSTEM,
    messages: [{ role: 'user', content }],
  })
  if (res.stop_reason === 'refusal') throw new QuizAiError('refused', 'The pages could not be read.')
  if (res.stop_reason === 'max_tokens' || !res.parsed_output) throw new QuizAiError('incomplete', 'Reading the pages was cut off.')
  return res.parsed_output
}

// ---------- Step 2: generate tasks ----------

const Common = {
  prompt: z.string(),
  explanation: z.string().describe('One short sentence a child understands, shown when they answer wrong.'),
  sourceQuote: z.string().describe('The exact sentence(s) from the page text that prove the answer, copied word for word.'),
  sourcePage: z.number().int(),
}

const GeneratedTasks = z.object({
  multipleChoice: z.array(z.object({ ...Common, options: z.array(z.string()).describe('3 or 4 options, exactly one correct, all plausible.'), correctIndex: z.number().int() })),
  trueFalse: z.array(z.object({ ...Common, answer: z.boolean() })),
  matchPairs: z.array(z.object({ ...Common, pairs: z.array(z.object({ left: z.string(), right: z.string() })).describe('3 to 6 pairs, each left matches exactly one right.') })),
  fillBlank: z.array(z.object({ ...Common, sentence: z.string().describe('Sentence with exactly one "___" where the answer goes.'), answer: z.string(), wordBank: z.array(z.string()).describe('The answer plus 2 or 3 wrong words of the same kind, no duplicates.') })),
})

export type TaskType = 'multipleChoice' | 'trueFalse' | 'matchPairs' | 'fillBlank'
export interface GenerateChoices {
  counts: Partial<Record<TaskType, number>>
  difficulty: 'easy' | 'medium' | 'hard'
  grade?: string
  language?: string
}

const difficultyHint = {
  easy: 'Easy: recall of facts stated directly on the page, short simple sentences.',
  medium: 'Medium: mostly recall, some "why/how" understanding, still only from the page.',
  hard: 'Hard: understanding and connecting ideas from the page; distractors are close but clearly wrong per the page.',
}

const GENERATE_SYSTEM = `You write quiz tasks for children aged 6 to 12 from the text of their own textbook page.
Rules:
- Every answer must be stated or directly supported by the page text. Never use outside knowledge for answers.
- Write in the same language as the page text, at a reading level that fits the grade.
- Exactly one correct answer per task. Wrong options must be clearly wrong according to the page, not tricky wording.
- Keep prompts short. No negatives like "Which is NOT". No "all of the above".
- Spread tasks across the whole page, do not ask the same fact twice.
- sourceQuote must be copied word for word from the page text.`

export interface GeneratedQuiz {
  tasks: Array<Record<string, unknown> & { type: TaskType; id: string }>
  requested: number
  dropped: { type: TaskType; reason: string }[]
}

export async function generateQuiz(client: Anthropic, analysis: Pick<PageAnalysis, 'pages' | 'grade' | 'language'>, choices: GenerateChoices, model = DEFAULT_MODEL): Promise<GeneratedQuiz> {
  const counts = Object.entries(choices.counts).filter(([, n]) => n && n > 0) as [TaskType, number][]
  const requested = counts.reduce((s, [, n]) => s + n, 0)
  if (requested === 0) throw new QuizAiError('bad_request', 'Pick at least one task type.')
  if (requested > 30) throw new QuizAiError('bad_request', 'Max 30 tasks per quiz.')

  const pageText = analysis.pages.map((p) => `--- Page ${p.page} ---\n${p.text}`).join('\n\n')
  const ask = [
    `Grade: ${choices.grade || analysis.grade || 'unknown'}. Language: ${choices.language || analysis.language}.`,
    difficultyHint[choices.difficulty],
    `Write exactly: ${counts.map(([t, n]) => `${n} ${t}`).join(', ')}. Leave other task types empty.`,
  ].join('\n')

  const res = await client.beta.messages.parse({
    model,
    max_tokens: 32000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: betaZodOutputFormat(GeneratedTasks) },
    system: GENERATE_SYSTEM,
    messages: [{ role: 'user', content: `<page_text>\n${pageText}\n</page_text>\n\n${ask}` }],
  })
  if (res.stop_reason === 'refusal') throw new QuizAiError('refused', 'Could not create the quiz.')
  if (res.stop_reason === 'max_tokens' || !res.parsed_output) throw new QuizAiError('incomplete', 'Writing the quiz was cut off.')

  const out = res.parsed_output
  const dropped: GeneratedQuiz['dropped'] = []
  const tasks: GeneratedQuiz['tasks'] = []
  let n = 0
  for (const type of ['multipleChoice', 'trueFalse', 'matchPairs', 'fillBlank'] as const) {
    const wanted = choices.counts[type] ?? 0
    for (const t of out[type].slice(0, wanted)) {
      const problem = checkTask(type, t as never, pageText)
      if (problem) dropped.push({ type, reason: problem })
      else tasks.push({ ...t, type, id: `t${++n}` })
    }
  }
  return { tasks: interleave(tasks), requested, dropped }
}

/** Deterministic answer checks. Returns a reason when the task must be dropped. */
export function checkTask(type: TaskType, t: Record<string, unknown>, pageText: string): string | null {
  const s = (v: unknown) => String(v ?? '').trim()
  const norm = (v: unknown) => s(v).toLowerCase()
  if (!s(t.prompt)) return 'empty prompt'
  switch (type) {
    case 'multipleChoice': {
      const opts = (t.options as string[]) ?? []
      const i = t.correctIndex as number
      if (opts.length < 3 || opts.length > 4) return 'needs 3 or 4 options'
      if (new Set(opts.map(norm)).size !== opts.length) return 'duplicate options'
      if (!(i >= 0 && i < opts.length)) return 'correct answer missing'
      break
    }
    case 'trueFalse':
      if (typeof t.answer !== 'boolean') return 'answer missing'
      break
    case 'matchPairs': {
      const pairs = (t.pairs as { left: string; right: string }[]) ?? []
      if (pairs.length < 3 || pairs.length > 6) return 'needs 3 to 6 pairs'
      if (new Set(pairs.map((p) => norm(p.left))).size !== pairs.length) return 'duplicate left side'
      if (new Set(pairs.map((p) => norm(p.right))).size !== pairs.length) return 'duplicate right side'
      break
    }
    case 'fillBlank': {
      const sentence = s(t.sentence)
      const bank = ((t.wordBank as string[]) ?? []).map(norm)
      if (sentence.split('___').length !== 2) return 'blank not found in sentence'
      if (!bank.includes(norm(t.answer))) return 'answer not in word bank'
      if (new Set(bank).size !== bank.length) return 'duplicate words in bank'
      if (bank.length < 3) return 'word bank too small'
      break
    }
  }
  // The quote must really be on the page (loose match: ignore case and spacing).
  const squash = (v: string) => v.toLowerCase().replace(/\s+/g, ' ').trim()
  const quote = squash(s(t.sourceQuote))
  if (quote.length < 8 || !squash(pageText).includes(quote.slice(0, 60))) return 'source quote not found on the page'
  return null
}

/** Mix task types so the round isn't four MCs in a row. */
function interleave<T extends { type: string }>(tasks: T[]): T[] {
  const byType = new Map<string, T[]>()
  for (const t of tasks) byType.set(t.type, [...(byType.get(t.type) ?? []), t])
  const out: T[] = []
  while (out.length < tasks.length) for (const list of byType.values()) if (list.length) out.push(list.shift()!)
  return out
}

export class QuizAiError extends Error {
  constructor(public code: 'refused' | 'incomplete' | 'bad_request', message: string) {
    super(message)
  }
}
