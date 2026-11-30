import { useState } from 'react'
import { BlankSlot, WordChip } from '../../components/ui'
import type { FillBlankTask } from '../../domain/types'
import { sounds } from '../sounds'
import type { TaskViewProps } from './types'

export function FillBlank({ task, checked, onAnswer }: TaskViewProps<FillBlankTask>) {
  const [word, setWord] = useState<string | null>(null)
  const [before, after] = task.sentence.split('___')
  const correct = word !== null && normalise(word) === normalise(task.answer)

  const choose = (w: string | null) => {
    if (checked) return
    sounds.pop()
    setWord(w)
    onAnswer({ ready: w !== null, correct: w !== null && normalise(w) === normalise(task.answer), given: w ?? undefined })
  }

  return (
    <>
      <div className="task-sentence">
        {before}
        <BlankSlot value={word ?? undefined} state={!word ? 'empty' : checked ? (correct ? 'correct' : 'wrong') : 'filled'} onClick={() => choose(null)} />
        {after}
      </div>
      <div className="task-bank">
        {task.wordBank.map((w) => (
          <WordChip key={w} word={w} used={w === word} onClick={() => choose(w)} />
        ))}
      </div>
    </>
  )
}

const normalise = (s: string) => s.trim().toLowerCase()
