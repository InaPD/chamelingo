import type { Task, TaskResult } from '../domain/types'

/**
 * Round logic, kept free of React so it is easy to test and to reuse for the
 * class game. A task answered wrong comes back once at the end of the round.
 */
export interface RoundState {
  queue: Task[]
  index: number
  /** First-attempt results, one per task. */
  results: TaskResult[]
  /** Task ids already re-queued, so a task returns only once. */
  retried: string[]
  /** Correct answers in a row (for "3 in a row!"). */
  inARow: number
  startedAt: number
  /** "Bring back mistakes later" setting. */
  bringBack: boolean
}

export function startRound(tasks: Task[], bringBack = true): RoundState {
  return { queue: [...tasks], index: 0, results: [], retried: [], inARow: 0, startedAt: Date.now(), bringBack }
}

export function currentTask(s: RoundState): Task | undefined {
  return s.queue[s.index]
}

export function isRetry(s: RoundState): boolean {
  const t = currentTask(s)
  return !!t && s.results.some((r) => r.taskId === t.id)
}

/** Record an answer. Match pairs are always correct once finished; mismatches only cost stars. */
export function answer(s: RoundState, correct: boolean, mismatches = 0, given?: string): RoundState {
  const t = currentTask(s)
  if (!t) return s
  const retry = isRetry(s)
  const results = retry ? s.results : [...s.results, { taskId: t.id, correct, mismatches: mismatches || undefined, given: correct ? undefined : given }]
  let queue = s.queue
  let retried = s.retried
  if (!correct && !retry && s.bringBack && !s.retried.includes(t.id)) {
    queue = [...queue, t]
    retried = [...retried, t.id]
  }
  return { ...s, results, queue, retried, inARow: correct ? s.inARow + 1 : 0 }
}

export function next(s: RoundState): RoundState {
  return { ...s, index: s.index + 1 }
}

export function isFinished(s: RoundState): boolean {
  return s.index >= s.queue.length
}

export function progress(s: RoundState): number {
  return s.queue.length ? s.index / s.queue.length : 0
}

export interface RoundSummary {
  total: number
  correct: number
  mismatches: number
  stars: 1 | 2 | 3
  perfect: boolean
  mistakes: string[]
  seconds: number
}

/** Stars come from accuracy only, never time. Each match mismatch counts as a missed point. */
export function summarize(s: RoundState): RoundSummary {
  const total = s.results.length
  const correct = s.results.filter((r) => r.correct).length
  const mismatches = s.results.reduce((n, r) => n + (r.mismatches ?? 0), 0)
  const accuracy = total ? correct / (total + mismatches) : 0
  const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.6 ? 2 : 1
  return {
    total,
    correct,
    mismatches,
    stars,
    perfect: total > 0 && correct === total && mismatches === 0,
    mistakes: s.results.filter((r) => !r.correct).map((r) => r.taskId),
    seconds: Math.round((Date.now() - s.startedAt) / 1000),
  }
}
