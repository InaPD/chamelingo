import type { Task } from '../../domain/types'

/** Same rules as the server's answer check (minus the source quote). Returns field → message. */
export function validateTask(t: Task): Record<string, string> {
  const e: Record<string, string> = {}
  const norm = (s: string) => s.trim().toLowerCase()
  if (!t.prompt.trim()) e.prompt = 'Write the question'
  switch (t.type) {
    case 'multipleChoice': {
      if (t.options.some((o) => !o.trim())) e.options = 'Fill in every option'
      else if (new Set(t.options.map(norm)).size !== t.options.length) e.options = 'Two options are the same'
      if (!(t.correctIndex >= 0 && t.correctIndex < t.options.length)) e.correct = 'Pick the correct answer'
      break
    }
    case 'matchPairs':
      if (t.pairs.some((p) => !p.left.trim() || !p.right.trim())) e.pairs = 'Fill in both sides of every pair'
      else if (new Set(t.pairs.map((p) => norm(p.left))).size !== t.pairs.length || new Set(t.pairs.map((p) => norm(p.right))).size !== t.pairs.length) e.pairs = 'Two pairs are the same'
      break
    case 'fillBlank': {
      if (t.sentence.split('___').length !== 2) e.sentence = 'Put exactly one ___ where the answer goes'
      if (!t.answer.trim()) e.answer = 'Write the answer'
      const bank = t.wordBank.map(norm).filter(Boolean)
      if (t.answer.trim() && !bank.includes(norm(t.answer))) e.wordBank = 'The answer must be one of the words'
      else if (new Set(bank).size !== bank.length) e.wordBank = 'Two words are the same'
      else if (bank.length < 3) e.wordBank = 'Add at least 2 wrong words'
      break
    }
  }
  return e
}
