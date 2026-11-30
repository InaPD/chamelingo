import type { Subject } from './types'

/** Kitsi's body colour per subject (spec section 7). */
export const subjectColor: Record<Subject, 'sky' | 'grape' | 'coral' | 'sun' | 'green'> = {
  science: 'sky',
  maths: 'grape',
  language: 'coral',
  history: 'sun',
  other: 'green',
}
