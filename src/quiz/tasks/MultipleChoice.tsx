import { useCallback, useState } from 'react'
import { OptionTile, type OptionState } from '../../components/ui'
import type { MultipleChoiceTask } from '../../domain/types'
import { sounds } from '../sounds'
import type { TaskViewProps } from './types'
import { useNumberKeys } from './useNumberKeys'

export function MultipleChoice({ task, checked, onAnswer }: TaskViewProps<MultipleChoiceTask>) {
  const [picked, setPicked] = useState<number | null>(null)

  const pick = useCallback(
    (i: number) => {
      if (checked) return
      sounds.pop()
      setPicked(i)
      onAnswer({ ready: true, correct: i === task.correctIndex, given: task.options[i] })
    },
    [checked, onAnswer, task],
  )
  useNumberKeys(task.options.length, !checked, pick)

  const stateFor = (i: number): OptionState => {
    if (!checked) return picked === i ? 'selected' : 'default'
    if (i === task.correctIndex) return picked === i ? 'correct' : 'revealed'
    return i === picked ? 'wrong' : 'disabled'
  }

  return (
    <div className="task-opts">
      {task.options.map((o, i) => (
        <OptionTile key={i} label={o} keyBadge={'ABCD'[i]} state={stateFor(i)} onClick={() => pick(i)} />
      ))}
    </div>
  )
}
