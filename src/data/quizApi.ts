import type { PageAnalysis, QuizChoices, Task, TaskType } from '../domain/types'
import { mockAnalysis, mockPool } from './mockPool'

/**
 * Talks to the Supabase Edge Functions (supabase/functions/*) that call Claude.
 * The Claude API key lives only on the server. Without VITE_SUPABASE_URL the app
 * runs in preview mode and returns a sample Water Cycle quiz.
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isPreviewMode = !SUPABASE_URL

export interface PageImage {
  mediaType: 'image/jpeg'
  base64: string
}

export interface GenerateResult {
  tasks: Task[]
  requested: number
  dropped: { type: TaskType; reason: string }[]
}

export class QuizApiError extends Error {
  retryable: boolean
  constructor(message: string, retryable: boolean) {
    super(message)
    this.retryable = retryable
  }
}

async function call<T>(fn: string, body: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${SUPABASE_URL}/functions/v1/${fn}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY ?? '', Authorization: `Bearer ${SUPABASE_ANON_KEY ?? ''}` },
      body: JSON.stringify(body),
    })
  } catch {
    throw new QuizApiError("You're offline. Check your connection and try again.", true)
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new QuizApiError(data.message ?? "Couldn't create the quiz.", data.retryable ?? true)
  return data as T
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function analyzePages(images: PageImage[]): Promise<PageAnalysis> {
  if (isPreviewMode) {
    await wait(2200)
    return mockAnalysis
  }
  return call<PageAnalysis>('analyze-pages', { images })
}

export async function generateQuiz(analysis: Pick<PageAnalysis, 'pages' | 'grade' | 'language'>, choices: QuizChoices): Promise<GenerateResult> {
  const counts = Object.fromEntries(Object.entries(choices.counts).filter(([, n]) => n > 0))
  if (isPreviewMode) {
    await wait(5500)
    return mockGenerate(choices.counts)
  }
  return call<GenerateResult>('generate-quiz', { analysis, choices: { counts, difficulty: choices.difficulty, grade: analysis.grade, language: analysis.language } })
}

/** Replace one task with a fresh one of the same type ("Redo"). */
export async function redoTask(analysis: Pick<PageAnalysis, 'pages' | 'grade' | 'language'>, task: Task, difficulty: QuizChoices['difficulty'], avoid: Task[]): Promise<Task | null> {
  if (isPreviewMode) {
    await wait(1500)
    const pool = mockPool[task.type] as Omit<Task, 'id' | 'type'>[]
    const fresh = pool.find((p) => !avoid.some((a) => a.prompt === p.prompt)) ?? pool[0]
    return { ...fresh, type: task.type, id: newId() } as Task
  }
  const counts = { multipleChoice: 0, trueFalse: 0, matchPairs: 0, fillBlank: 0, [task.type]: 1 }
  const r = await generateQuiz(analysis, { counts, difficulty, mode: 'kid' })
  return r.tasks[0] ? { ...r.tasks[0], id: newId() } : null
}

let seq = 0
const newId = () => `t-${Date.now().toString(36)}-${++seq}`

function mockGenerate(counts: Record<TaskType, number>): GenerateResult {
  const tasks: Task[] = []
  for (const type of Object.keys(counts) as TaskType[]) {
    const pool = mockPool[type] as Omit<Task, 'id' | 'type'>[]
    for (let i = 0; i < counts[type]; i++) tasks.push({ ...pool[i % pool.length], type, id: newId() } as Task)
  }
  // Interleave types like the real generator.
  const byType = new Map<string, Task[]>()
  tasks.forEach((t) => byType.set(t.type, [...(byType.get(t.type) ?? []), t]))
  const mixed: Task[] = []
  while (mixed.length < tasks.length) for (const l of byType.values()) if (l.length) mixed.push(l.shift()!)
  return { tasks: mixed, requested: tasks.length, dropped: [] }
}
