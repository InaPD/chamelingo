/**
 * Camelingo data model.
 * The screens are built against these types with mock data first; the Supabase
 * layer will implement the same shapes so screens don't change when it lands.
 */

export type Subject = 'science' | 'maths' | 'language' | 'history' | 'other'
export type Difficulty = 'easy' | 'medium' | 'hard'

/** MVP task types. Later types (ordering, image labels, ...) get added here. */
export type TaskType = 'multipleChoice' | 'trueFalse' | 'matchPairs' | 'fillBlank'

export interface Account {
  id: string
  role: 'parent' | 'teacher'
  email: string
  /** Free plan: 30 pages per month. */
  plan: 'free' | 'paid'
  pagesUsedThisMonth: number
}

/** Up to 10 per account, all on one device. */
export interface ChildProfile {
  id: string
  accountId: string
  nickname: string
  grade?: string
  /** Index into the 10 Kitsi avatar variants (colour + accessory). */
  avatar: number
  /** Total finished rounds; drives the flower crown (7 flowers = one crown). */
  roundsFinished: number
  crownStylesEarned: CrownStyle[]
  streakDays: number
}

export type CrownStyle = 'daisy' | 'sunflower' | 'cherryBlossom' | 'rainbow'

export interface PageScan {
  id: string
  /** Downscaled photo (data URL in the prototype, storage URL later). */
  imageUrl: string
  /** Quarter turns clockwise applied by the grown-up. */
  rotation?: 0 | 1 | 2 | 3
  /** Text the AI read from the page, kept so quizzes can be regenerated. */
  extractedText?: string
}

export interface TaskBase {
  id: string
  type: TaskType
  prompt: string
  /** One-line explanation shown on the "oops" sheet. */
  explanation?: string
  /** Sentence(s) from the page that prove the answer (shown to the grown-up in review). */
  sourceQuote?: string
  sourcePage?: number
}

export interface MultipleChoiceTask extends TaskBase {
  type: 'multipleChoice'
  options: string[]
  correctIndex: number
}

export interface TrueFalseTask extends TaskBase {
  type: 'trueFalse'
  answer: boolean
}

export interface MatchPairsTask extends TaskBase {
  type: 'matchPairs'
  pairs: { left: string; right: string }[]
}

export interface FillBlankTask extends TaskBase {
  type: 'fillBlank'
  /** Sentence with exactly one "___" marker (one blank per sentence in MVP). */
  sentence: string
  answer: string
  wordBank: string[]
}

export type Task = MultipleChoiceTask | TrueFalseTask | MatchPairsTask | FillBlankTask

/** A quiz made from one or more photographed pages. */
export interface QuizSet {
  id: string
  accountId: string
  title: string
  subject: Subject
  grade?: string
  topics: string[]
  difficulty: Difficulty
  pages: PageScan[]
  tasks: Task[]
  createdAt: string
  /** Page text read once by the AI, so a new task mix doesn't re-read the photos. */
  pageText?: { page: number; text: string }[]
  language?: string
}

/** What the AI read from the photographed pages (content check). */
export interface PageAnalysis {
  readable: boolean
  unreadableReason: string
  language: string
  subject: Subject
  grade: string
  title: string
  topics: string[]
  suggestedTypes: TaskType[]
  warnings: string[]
  pages: { page: number; text: string }[]
}

export interface QuizChoices {
  counts: Record<TaskType, number>
  difficulty: Difficulty
  mode: 'kid' | 'class'
}

export interface TaskResult {
  taskId: string
  correct: boolean
  /** Match pairs only: mismatches lower stars, never the score. */
  mismatches?: number
  /** What the child answered (for the grown-up's results screen). */
  given?: string
}

export interface Round {
  id: string
  setId: string
  childId: string
  kind: 'normal' | 'practice'
  startedAt: string
  /** Only finished rounds grow a flower. */
  finishedAt?: string
  results: TaskResult[]
  /** Number of tasks planned for the round (to show "Stopped at task 9 of 15"). */
  taskCount: number
  durationSeconds: number
  stars?: 1 | 2 | 3
}
