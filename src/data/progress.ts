import type { ChildProfile, QuizSet, Round, Subject, Task } from '../domain/types'

/** Derived numbers for results, progress and the weekly report. Pure functions over rounds and sets. */

export const roundScore = (r: Round) => ({ correct: r.results.filter((x) => x.correct).length, total: r.results.length })

export function weekStart(d = new Date()): Date {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7)) // Monday
  return x
}

export function roundsInRange(rounds: Round[], childId: string, from: Date, to: Date) {
  return rounds.filter((r) => r.childId === childId && new Date(r.startedAt) >= from && new Date(r.startedAt) < to)
}

/** Days (Mon..Sun) of the given week on which the child played. */
export function playedDays(rounds: Round[], childId: string, week: Date): boolean[] {
  const days = Array(7).fill(false)
  for (const r of roundsInRange(rounds, childId, week, new Date(week.getTime() + 7 * 86400000))) days[(new Date(r.startedAt).getDay() + 6) % 7] = true
  return days
}

export interface MissedTask {
  set: QuizSet
  task: Task
  misses: number
  attempts: number
}

/** Tasks the child missed most often (first attempts only), most-missed first. */
export function mostMissed(rounds: Round[], sets: QuizSet[], childId?: string, limit = 5): MissedTask[] {
  const map = new Map<string, MissedTask>()
  for (const r of rounds) {
    if (childId && r.childId !== childId) continue
    const set = sets.find((s) => s.id === r.setId)
    if (!set) continue
    for (const res of r.results) {
      const task = set.tasks.find((t) => t.id === res.taskId)
      if (!task) continue
      const key = `${set.id}/${task.id}`
      const m = map.get(key) ?? { set, task, misses: 0, attempts: 0 }
      m.attempts++
      if (!res.correct) m.misses++
      map.set(key, m)
    }
  }
  return [...map.values()].filter((m) => m.misses > 0).sort((a, b) => b.misses - a.misses || b.misses / b.attempts - a.misses / a.attempts).slice(0, limit)
}

export function accuracyBySubject(rounds: Round[], sets: QuizSet[], childId: string): { subject: Subject; accuracy: number; tasks: number }[] {
  const agg = new Map<Subject, { c: number; n: number }>()
  for (const r of rounds) {
    if (r.childId !== childId) continue
    const set = sets.find((s) => s.id === r.setId)
    if (!set) continue
    const a = agg.get(set.subject) ?? { c: 0, n: 0 }
    const { correct, total } = roundScore(r)
    a.c += correct
    a.n += total
    agg.set(set.subject, a)
  }
  return [...agg.entries()].map(([subject, a]) => ({ subject, accuracy: a.n ? a.c / a.n : 0, tasks: a.n })).sort((a, b) => b.tasks - a.tasks)
}

/** Per-set accuracy for a child, split into strong (≥ 85%) and needs work (< 70%). */
export function setStrength(rounds: Round[], sets: QuizSet[], childId: string) {
  const per = new Map<string, { set: QuizSet; c: number; n: number }>()
  for (const r of rounds) {
    if (r.childId !== childId) continue
    const set = sets.find((s) => s.id === r.setId)
    if (!set) continue
    const p = per.get(set.id) ?? { set, c: 0, n: 0 }
    const { correct, total } = roundScore(r)
    p.c += correct
    p.n += total
    per.set(set.id, p)
  }
  const list = [...per.values()].map((p) => ({ set: p.set, accuracy: p.n ? p.c / p.n : 0 }))
  return { strong: list.filter((x) => x.accuracy >= 0.85), needsWork: list.filter((x) => x.accuracy < 0.7) }
}

export interface WeeklyReport {
  child: ChildProfile
  from: Date
  to: Date
  rounds: Round[]
  sets: QuizSet[]
  tasks: number
  accuracy: number
  mastered: string[]
  keepPractising: MissedTask[]
  revisit: QuizSet[]
  days: boolean[]
  kitsiNote: string
}

export function weeklyReport(child: ChildProfile, allRounds: Round[], allSets: QuizSet[], from: Date): WeeklyReport {
  const to = new Date(from.getTime() + 7 * 86400000)
  const rounds = roundsInRange(allRounds, child.id, from, to)
  const setIds = [...new Set(rounds.map((r) => r.setId))]
  const sets = allSets.filter((s) => setIds.includes(s.id))
  const tasks = rounds.reduce((n, r) => n + r.results.length, 0)
  const correct = rounds.reduce((n, r) => n + roundScore(r).correct, 0)
  const { strong, needsWork } = setStrength(rounds, allSets, child.id)
  const keepPractising = mostMissed(rounds, allSets, child.id, 4)
  const accuracy = tasks ? correct / tasks : 0
  const name = child.nickname
  const kitsiNote = !rounds.length
    ? `I missed you this week, ${name}. Shall we play a quiz together?`
    : accuracy >= 0.85
      ? `Wow, ${name}! You knew almost everything this week. My crown is so happy.`
      : `Great work, ${name}! You practised ${tasks} tasks. Let's look at the tricky ones together.`
  return {
    child,
    from,
    to,
    rounds,
    sets,
    tasks,
    accuracy,
    mastered: strong.flatMap((s) => s.set.topics).slice(0, 8),
    keepPractising,
    revisit: needsWork.map((n) => n.set),
    days: playedDays(allRounds, child.id, from),
    kitsiNote,
  }
}

export function correctAnswerText(task: Task): string {
  switch (task.type) {
    case 'multipleChoice':
      return task.options[task.correctIndex]
    case 'trueFalse':
      return task.answer ? 'True' : 'False'
    case 'fillBlank':
      return task.answer
    case 'matchPairs':
      return task.pairs.map((p) => `${p.left} → ${p.right}`).join(', ')
  }
}

export function timeAgo(iso: string): string {
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`
  if (s < 86400) return `${Math.round(s / 3600)} h ago`
  const d = Math.round(s / 86400)
  return d === 1 ? 'yesterday' : `${d} days ago`
}

export const fmtDate = (d: Date | string) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
export const fmtDuration = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
