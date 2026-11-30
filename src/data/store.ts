import { useSyncExternalStore } from 'react'
import { fractionsSet, plantsSet } from '../domain/demoSets'
import { demoChildren, waterCycleSet } from '../domain/mockData'
import type { ChildProfile, QuizSet, Round, Task } from '../domain/types'

/**
 * Data access used by the screens. This mock keeps everything in localStorage
 * (seeded with demo data); the Supabase version will implement the same functions.
 */
const K = { children: 'camelingo.mock.children', sets: 'camelingo.mock.sets', rounds: 'camelingo.mock.rounds', seeded: 'camelingo.mock.seeded.v2', reports: 'camelingo.mock.reports', session: 'camelingo.session', settings: 'camelingo.settings', kidActive: 'camelingo.kidActive' }
export const MAX_CHILDREN = 10

export interface Session {
  email: string
  name: string
  role: 'parent' | 'teacher'
  /** "Tutor or both": parent home with the class game switched on. */
  teamGame?: boolean
  /** Finished the first-run setup (role, children, PIN). */
  onboarded: boolean
}

export interface Settings {
  pin: string | null
  exitMethod: 'pin' | 'hold'
  readAloudEasy: boolean
  showAnswer: boolean
  bringBackMistakes: boolean
  keepPhotos: boolean
  weeklyEmail: boolean
  quizLanguage: string
}
const defaultSettings: Settings = { pin: null, exitMethod: 'pin', readAloudEasy: true, showAnswer: true, bringBackMistakes: true, keepPhotos: false, weeklyEmail: true, quizLanguage: 'page' }
export const FREE_PAGES = 30

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or blocked */
  }
  notify()
}

// ---- change notifications so screens re-render after writes ----
let version = 0
const listeners = new Set<() => void>()
function notify() {
  version++
  listeners.forEach((l) => l())
}
/** Re-render when the store changes. */
export function useStoreVersion() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => version,
  )
}

// ---- seed ----
function ensureSeeded() {
  if (read(K.seeded, false)) return
  write(K.children, demoChildren.map((c, i) => ({ ...c, grade: ['Grade 3', 'Grade 2', 'Grade 4'][i] })))
  write(K.sets, [fractionsSet, plantsSet, waterCycleSet])
  write(K.rounds, seedRounds())
  write(K.seeded, true)
}

/** Two weeks of plausible rounds for the demo children. */
function seedRounds(): Round[] {
  const day = 86400000
  const now = Date.now()
  const plan: [string, QuizSet, number, string[]][] = [
    // childId, set, days ago, missed task ids
    ['c1', waterCycleSet, 0.1, ['t5', 't4']],
    ['c1', plantsSet, 1, []],
    ['c1', fractionsSet, 2, ['f4', 'f1']],
    ['c1', waterCycleSet, 3, ['t5', 't2', 't4']],
    ['c1', fractionsSet, 8, ['f4', 'f3']],
    ['c2', plantsSet, 0.3, ['p3']],
    ['c2', plantsSet, 4, ['p3', 'p5']],
    ['c3', fractionsSet, 0.5, []],
    ['c3', waterCycleSet, 1.5, ['t1']],
    ['c3', plantsSet, 5, []],
    ['c3', fractionsSet, 9, ['f2']],
  ]
  return plan.map(([childId, set, ago, missed], i) => {
    const start = now - ago * day - 600000
    const results = set.tasks.map((t) => ({ taskId: t.id, correct: !missed.includes(t.id), given: missed.includes(t.id) ? wrongAnswer(t) : undefined }))
    const accuracy = results.filter((r) => r.correct).length / results.length
    return {
      id: `seed-${i}`,
      setId: set.id,
      childId,
      kind: 'normal' as const,
      startedAt: new Date(start).toISOString(),
      finishedAt: new Date(start + 420000).toISOString(),
      results,
      taskCount: set.tasks.length,
      durationSeconds: 300 + i * 23,
      stars: (accuracy >= 0.9 ? 3 : accuracy >= 0.6 ? 2 : 1) as 1 | 2 | 3,
    }
  })
}

function wrongAnswer(t: Task): string {
  switch (t.type) {
    case 'multipleChoice':
      return t.options[(t.correctIndex + 1) % t.options.length]
    case 'trueFalse':
      return t.answer ? 'False' : 'True'
    case 'fillBlank':
      return t.wordBank.find((w) => w !== t.answer) ?? ''
    case 'matchPairs':
      return ''
  }
}

const children = () => (ensureSeeded(), read<ChildProfile[]>(K.children, []))
const sets = () => (ensureSeeded(), read<QuizSet[]>(K.sets, []))
const rounds = () => (ensureSeeded(), read<Round[]>(K.rounds, []))

export const store = {
  // ---- children ----
  listChildren: (): ChildProfile[] => children(),
  getChild: (id: string) => children().find((c) => c.id === id),
  addChild(c: Pick<ChildProfile, 'nickname' | 'grade' | 'avatar'>): ChildProfile | null {
    const list = children()
    if (list.length >= MAX_CHILDREN) return null
    const child: ChildProfile = { id: `c-${Date.now().toString(36)}`, accountId: 'acc-demo', roundsFinished: 0, crownStylesEarned: [], streakDays: 0, ...c }
    write(K.children, [...list, child])
    return child
  },
  updateChild(id: string, patch: Partial<ChildProfile>) {
    write(K.children, children().map((c) => (c.id === id ? { ...c, ...patch } : c)))
  },
  removeChild(id: string) {
    write(K.children, children().filter((c) => c.id !== id))
    write(K.rounds, rounds().filter((r) => r.childId !== id))
  },
  resetChildProgress(id: string) {
    store.updateChild(id, { roundsFinished: 0, crownStylesEarned: [], streakDays: 0 })
    write(K.rounds, rounds().filter((r) => r.childId !== id))
  },

  // ---- sets ----
  listSets: (): QuizSet[] => sets(),
  getSet: (id: string): QuizSet | undefined => sets().find((s) => s.id === id),
  /** Saves a set. Photos stay in memory only in the prototype (too big for localStorage). */
  saveSet(set: QuizSet) {
    const rest = sets().filter((s) => s.id !== set.id)
    write(K.sets, [{ ...set, pages: set.pages.map((p) => ({ ...p, imageUrl: '' })) }, ...rest].slice(0, 40))
  },
  updateSet(id: string, patch: Partial<QuizSet>) {
    write(K.sets, sets().map((s) => (s.id === id ? { ...s, ...patch } : s)))
  },
  deleteSet(id: string): () => void {
    const before = sets()
    write(K.sets, before.filter((s) => s.id !== id))
    return () => write(K.sets, before)
  },
  duplicateSet(id: string): QuizSet | undefined {
    const s = store.getSet(id)
    if (!s) return
    const copy = { ...s, id: `set-${Date.now().toString(36)}`, title: `${s.title} (copy)`, createdAt: new Date().toISOString() }
    write(K.sets, [copy, ...sets()])
    return copy
  },

  // ---- rounds ----
  listRounds: (): Round[] => rounds().sort((a, b) => b.startedAt.localeCompare(a.startedAt)),
  getRound: (id: string) => rounds().find((r) => r.id === id),
  /** Saves a round (finished or not). Only a finished one grows the child's crown by one flower. */
  saveRound(round: Round): ChildProfile | undefined {
    write(K.rounds, [round, ...rounds().filter((r) => r.id !== round.id)])
    if (!round.finishedAt) return store.getChild(round.childId)
    const list = children()
    const child = list.find((c) => c.id === round.childId)
    if (!child) return undefined
    child.roundsFinished += 1
    const style = crownStyleFor(child.roundsFinished - 1)
    if (child.roundsFinished % 7 === 0 && !child.crownStylesEarned.includes(style)) child.crownStylesEarned.push(style)
    write(K.children, list)
    return child
  },

  // ---- account ----
  /** Demo account until auth lands. */
  account: () => {
    const s = store.session()
    return { name: s?.name ?? 'Alex', email: s?.email ?? '', role: s?.role ?? 'parent', teamGame: !!s?.teamGame }
  },

  // ---- session (mock auth: Supabase magic link / Apple / Google later) ----
  session: (): Session | null => read<Session | null>(K.session, null),
  /** Signs in. A new account starts empty; the demo account gets the sample children, sets and history. */
  signIn(email: string, opts: { demo?: boolean; name?: string } = {}): Session {
    const demo = !!opts.demo
    if (!demo) {
      write(K.children, [])
      write(K.sets, [])
      write(K.rounds, [])
      write(K.seeded, true)
    } else {
      try {
        ;[K.children, K.sets, K.rounds, K.seeded].forEach((k) => localStorage.removeItem(k))
      } catch {
        /* ignore */
      }
      ensureSeeded()
    }
    const prefix = email.split('@')[0].split(/[._+-]/)[0] || 'there'
    const session: Session = {
      email,
      name: demo ? 'Alex' : opts.name ?? prefix.charAt(0).toUpperCase() + prefix.slice(1),
      role: 'parent',
      onboarded: demo,
    }
    write(K.session, session)
    if (demo) store.updateSettings({ pin: '1234' })
    return session
  },
  updateSession(patch: Partial<Session>) {
    const s = store.session()
    if (s) write(K.session, { ...s, ...patch })
  },
  signOut() {
    try {
      localStorage.removeItem(K.session)
      localStorage.removeItem(K.kidActive)
    } catch {
      /* ignore */
    }
    notify()
  },

  // ---- settings (G3) ----
  settings: (): Settings => ({ ...defaultSettings, ...read<Partial<Settings>>(K.settings, {}) }),
  updateSettings(patch: Partial<Settings>) {
    write(K.settings, { ...store.settings(), ...patch })
  },

  // ---- kid mode in progress (D3: reopening the app goes back into kid mode, never the grown-up app) ----
  kidActive: () => read<string | null>(K.kidActive, null),
  setKidActive(path: string | null) {
    try {
      if (path) localStorage.setItem(K.kidActive, JSON.stringify(path))
      else localStorage.removeItem(K.kidActive)
    } catch {
      /* ignore */
    }
  },

  // ---- privacy (G7) ----
  exportData() {
    return { exportedAt: new Date().toISOString(), account: store.account(), settings: { ...store.settings(), pin: store.settings().pin ? 'set' : null }, children: children(), sets: sets(), rounds: rounds() }
  },
  deletePlayHistory() {
    write(K.rounds, [])
    write(K.children, children().map((c) => ({ ...c, roundsFinished: 0, crownStylesEarned: [], streakDays: 0 })))
  },
  deleteAccount() {
    try {
      Object.values(K).forEach((k) => localStorage.removeItem(k))
    } catch {
      /* ignore */
    }
    notify()
  },
  /** Reports of wrong tasks (E4). Sent to the backend later for prompt quality. */
  reportTask(r: { setId: string; taskId: string; reason: string; note: string }) {
    write(K.reports, [...read<unknown[]>(K.reports, []), { ...r, at: new Date().toISOString() }])
  },
  /** Pages used this month: demo base + pages of sets made this month. */
  pagesUsedThisMonth(): number {
    const month = new Date().toISOString().slice(0, 7)
    return 14 + sets().filter((s) => s.createdAt.startsWith(month)).reduce((n, s) => n + Math.max(1, s.pages.length), 0)
  },

  /** Back to the demo account with fresh sample data. */
  resetDemo() {
    try {
      Object.values(K).forEach((k) => localStorage.removeItem(k))
    } catch {
      /* ignore */
    }
    store.signIn('alex@example.com', { demo: true })
  },
}

const styles = ['daisy', 'sunflower', 'cherryBlossom', 'rainbow'] as const

/** Which crown is growing after n finished rounds (7 flowers per crown). */
export function crownStyleFor(roundsFinished: number) {
  return styles[Math.min(styles.length - 1, Math.floor(roundsFinished / 7))]
}

/** Flowers on the crown currently growing (0 to 6; 7 completes it). */
export function crownFlowers(roundsFinished: number) {
  return roundsFinished % 7
}
