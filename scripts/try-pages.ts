/**
 * Try quiz generation on real textbook photos, without the app or Supabase.
 *
 *   ANTHROPIC_API_KEY=... npx tsx scripts/try-pages.ts photo1.jpg [photo2.jpg ...]
 *   options (env): CLAUDE_MODEL=claude-haiku-5-5  DIFFICULTY=easy  COUNTS="multipleChoice=4,trueFalse=3,matchPairs=1,fillBlank=3"
 *
 * Writes the page analysis, the quiz and any dropped tasks to try-output/<timestamp>.json
 * so different models can be compared on the same pages.
 */
import Anthropic from '@anthropic-ai/sdk'
import fs from 'node:fs'
import path from 'node:path'
import { analyzePages, DEFAULT_MODEL, generateQuiz, type ImageInput, type TaskType } from '../supabase/functions/_shared/quizAi.ts'

const files = process.argv.slice(2)
if (!files.length) {
  console.error('Usage: npx tsx scripts/try-pages.ts photo1.jpg [photo2.jpg ...]')
  process.exit(1)
}
const model = process.env.CLAUDE_MODEL ?? DEFAULT_MODEL
const counts = Object.fromEntries(
  (process.env.COUNTS ?? 'multipleChoice=4,trueFalse=3,matchPairs=1,fillBlank=3').split(',').map((kv) => {
    const [k, v] = kv.split('=')
    return [k as TaskType, Number(v)]
  }),
)
const types: Record<string, ImageInput['mediaType']> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' }

const images: ImageInput[] = files.map((f) => {
  const mediaType = types[path.extname(f).toLowerCase()]
  if (!mediaType) throw new Error(`Unsupported file type: ${f} (use JPG, PNG or WebP)`)
  return { mediaType, base64: fs.readFileSync(f).toString('base64') }
})

const client = new Anthropic()
const t0 = Date.now()
const analysis = await analyzePages(client, images, model)
const t1 = Date.now()
console.log(`Read ${files.length} page(s) in ${((t1 - t0) / 1000).toFixed(1)} s: ${analysis.title} · ${analysis.subject} · ${analysis.grade} · ${analysis.language}`)
if (!analysis.readable) {
  console.log('Unreadable:', analysis.unreadableReason)
  process.exit(0)
}
analysis.warnings.forEach((w) => console.log('Warning:', w))

const quiz = await generateQuiz(client, analysis, { counts, difficulty: (process.env.DIFFICULTY as 'easy' | 'medium' | 'hard') ?? 'medium' }, model)
console.log(`Wrote ${quiz.tasks.length} of ${quiz.requested} tasks in ${((Date.now() - t1) / 1000).toFixed(1)} s`)
quiz.dropped.forEach((d) => console.log(`Dropped ${d.type}: ${d.reason}`))
for (const t of quiz.tasks) console.log(`\n[${t.type}] ${t.prompt}\n  ${JSON.stringify(answerOf(t))}\n  from: "${t.sourceQuote}"`)

fs.mkdirSync('try-output', { recursive: true })
const out = path.join('try-output', `${new Date().toISOString().replace(/[:.]/g, '-')}-${model}.json`)
fs.writeFileSync(out, JSON.stringify({ model, files, analysis, quiz }, null, 2))
console.log(`\nSaved ${out}`)

function answerOf(t: Record<string, unknown>) {
  switch (t.type) {
    case 'multipleChoice':
      return { options: t.options, correct: (t.options as string[])[t.correctIndex as number] }
    case 'trueFalse':
      return { answer: t.answer }
    case 'matchPairs':
      return t.pairs
    case 'fillBlank':
      return { sentence: t.sentence, answer: t.answer, wordBank: t.wordBank }
  }
}
