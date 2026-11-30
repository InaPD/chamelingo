import { demoChildren, waterCycleSet } from '../domain/mockData'
import type { ChildProfile, QuizSet, Round } from '../domain/types'

/**
 * Data access used by the screens. This mock keeps profiles in localStorage;
 * the Supabase version will implement the same functions.
 */
const KEY = 'camelingo.mock.children'
/** Finished rounds this session (the backend will persist these for the parent report). */
const rounds: Round[] = []

const SETS_KEY = 'camelingo.mock.sets'
function loadSets(): QuizSet[] {
  try {
    return JSON.parse(localStorage.getItem(SETS_KEY) ?? '[]') as QuizSet[]
  } catch {
    return []
  }
}

function load(): ChildProfile[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as ChildProfile[]
  } catch {
    /* storage blocked: fall back to demo data */
  }
  return demoChildren.map((c) => ({ ...c }))
}

function save(children: ChildProfile[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(children))
  } catch {
    /* ignore */
  }
}

export const store = {
  listChildren(): ChildProfile[] {
    return load()
  },
  getChild(id: string): ChildProfile | undefined {
    return load().find((c) => c.id === id)
  },
  getSet(id: string): QuizSet | undefined {
    if (id === waterCycleSet.id) return waterCycleSet
    return loadSets().find((s) => s.id === id)
  },
  /** Saves a set. Photos stay in memory only in the prototype (too big for localStorage). */
  saveSet(set: QuizSet) {
    const sets = loadSets().filter((s) => s.id !== set.id)
    sets.unshift({ ...set, pages: set.pages.map((p) => ({ ...p, imageUrl: '' })) })
    try {
      localStorage.setItem(SETS_KEY, JSON.stringify(sets.slice(0, 20)))
    } catch {
      /* storage full or blocked */
    }
  },
  listSets(): QuizSet[] {
    return loadSets()
  },
  /** Saves a finished round and grows the child's crown by one flower. */
  finishRound(childId: string, round: Round): ChildProfile | undefined {
    rounds.push(round)
    const children = load()
    const child = children.find((c) => c.id === childId)
    if (!child) return undefined
    child.roundsFinished += 1
    const style = crownStyleFor(child.roundsFinished - 1)
    if (child.roundsFinished % 7 === 0 && !child.crownStylesEarned.includes(style)) child.crownStylesEarned.push(style)
    save(children)
    return child
  },
  resetDemo() {
    try {
      localStorage.removeItem(KEY)
    } catch {
      /* ignore */
    }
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
