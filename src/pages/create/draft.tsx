import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { analyzePages, type GenerateResult } from '../../data/quizApi'
import type { PageAnalysis, QuizChoices, QuizSet, TaskType } from '../../domain/types'
import { pageForUpload } from './images'

/** In-progress quiz being created (C1 → C11). Lives in memory until saved. */
export interface DraftPage {
  id: string
  dataUrl: string
  rotation: 0 | 1 | 2 | 3
}

type AnalysisState = { status: 'idle' } | { status: 'running' } | { status: 'done'; analysis: PageAnalysis } | { status: 'error'; message: string }

const CHOICES_KEY = 'camelingo.lastChoices'
export const MAX_PAGES = 10
export const MAX_TASKS = 30

const defaultChoices: QuizChoices = {
  counts: { multipleChoice: 5, trueFalse: 0, matchPairs: 3, fillBlank: 4 },
  difficulty: 'medium',
  mode: 'kid',
}

function loadChoices(): QuizChoices {
  try {
    const raw = localStorage.getItem(CHOICES_KEY)
    if (raw) return { ...defaultChoices, ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  return defaultChoices
}

interface Draft {
  pages: DraftPage[]
  addPage: (dataUrl: string) => void
  updatePages: (pages: DraftPage[]) => void
  analysis: AnalysisState
  startAnalysis: () => void
  /** Topic fields the grown-up corrected (C6). */
  topic: Partial<Pick<PageAnalysis, 'subject' | 'grade' | 'language' | 'title'>>
  setTopic: (t: Draft['topic']) => void
  choices: QuizChoices
  setChoices: (c: QuizChoices) => void
  rememberChoices: () => void
  /** Choices are pre-filled from last time. */
  prefilled: boolean
  result: GenerateResult | null
  setResult: (r: GenerateResult | null) => void
  savedSetId: string | null
  setSavedSetId: (id: string) => void
  reset: () => void
  /** Open an existing set for editing (review) or for a new mix from its stored page text. */
  loadSet: (set: QuizSet, opts?: { difficulty?: QuizChoices['difficulty']; asNew?: boolean }) => void
}

const Ctx = createContext<Draft | null>(null)

export function DraftProvider({ children }: { children: ReactNode }) {
  const [pages, setPages] = useState<DraftPage[]>([])
  const [analysis, setAnalysis] = useState<AnalysisState>({ status: 'idle' })
  const [topic, setTopic] = useState<Draft['topic']>({})
  const [prefilled] = useState(() => {
    try {
      return !!localStorage.getItem(CHOICES_KEY)
    } catch {
      return false
    }
  })
  const [choices, setChoices] = useState<QuizChoices>(loadChoices)
  const [result, setResult] = useState<GenerateResult | null>(null)
  const [savedSetId, setSavedSetId] = useState<string | null>(null)
  const runId = useRef(0)

  const invalidate = () => {
    runId.current++
    setAnalysis({ status: 'idle' })
    setResult(null)
  }

  const addPage = useCallback((dataUrl: string) => {
    setPages((p) => (p.length >= MAX_PAGES ? p : [...p, { id: crypto.randomUUID(), dataUrl, rotation: 0 }]))
    invalidate()
  }, [])

  const updatePages = useCallback((next: DraftPage[]) => {
    setPages(next)
    invalidate()
  }, [])

  const startAnalysis = useCallback(() => {
    const id = ++runId.current
    setAnalysis({ status: 'running' })
    ;(async () => {
      try {
        const images = await Promise.all(pages.map((p) => pageForUpload(p.dataUrl, p.rotation)))
        const a = await analyzePages(images)
        if (runId.current !== id) return
        setAnalysis({ status: 'done', analysis: a })
        // First time: pre-tick the suggested types.
        if (!prefilled && a.suggestedTypes.length) {
          setChoices((c) => {
            const counts = { ...c.counts }
            for (const t of Object.keys(counts) as TaskType[]) if (!a.suggestedTypes.includes(t)) counts[t] = 0
            for (const t of a.suggestedTypes) if (!counts[t]) counts[t] = 3
            return { ...c, counts }
          })
        }
      } catch (e) {
        if (runId.current === id) setAnalysis({ status: 'error', message: e instanceof Error ? e.message : 'Could not read the page.' })
      }
    })()
  }, [pages, prefilled])

  const rememberChoices = useCallback(() => {
    try {
      localStorage.setItem(CHOICES_KEY, JSON.stringify(choices))
    } catch {
      /* ignore */
    }
  }, [choices])

  const reset = useCallback(() => {
    setPages([])
    invalidate()
    setTopic({})
    setSavedSetId(null)
  }, [])

  const loadSet = useCallback((set: QuizSet, opts?: { difficulty?: QuizChoices['difficulty']; asNew?: boolean }) => {
    runId.current++
    setPages(set.pages.filter((p) => p.imageUrl).map((p) => ({ id: p.id, dataUrl: p.imageUrl, rotation: p.rotation ?? 0 })))
    setAnalysis({
      status: 'done',
      analysis: {
        readable: true,
        unreadableReason: '',
        language: set.language ?? 'English',
        subject: set.subject,
        grade: set.grade ?? '',
        title: set.title,
        topics: set.topics,
        suggestedTypes: [],
        warnings: [],
        pages: set.pageText ?? [{ page: 1, text: set.tasks.map((t) => t.sourceQuote ?? '').join(' ') }],
      },
    })
    setTopic({})
    setChoices((c) => ({ ...c, difficulty: opts?.difficulty ?? set.difficulty }))
    setResult(opts?.asNew ? null : { tasks: set.tasks, requested: set.tasks.length, dropped: [] })
    setSavedSetId(opts?.asNew ? null : set.id)
  }, [])

  const value = useMemo(
    () => ({ pages, addPage, updatePages, analysis, startAnalysis, topic, setTopic, choices, setChoices, rememberChoices, prefilled, result, setResult, savedSetId, setSavedSetId, reset, loadSet }),
    [pages, addPage, updatePages, analysis, startAnalysis, topic, choices, rememberChoices, prefilled, result, savedSetId, reset, loadSet],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDraft() {
  const d = useContext(Ctx)
  if (!d) throw new Error('useDraft outside DraftProvider')
  return d
}

/** Analysis with the grown-up's topic corrections applied. */
// eslint-disable-next-line react-refresh/only-export-components
export function effectiveAnalysis(d: Draft): PageAnalysis | null {
  return d.analysis.status === 'done' ? { ...d.analysis.analysis, ...d.topic } : null
}
