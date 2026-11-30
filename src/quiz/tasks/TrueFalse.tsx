import { useCallback, useState } from 'react'
import { Icon } from '../../components/Icon'
import { OptionTile, type OptionState } from '../../components/ui'
import type { TrueFalseTask } from '../../domain/types'
import { sounds } from '../sounds'
import type { TaskViewProps } from './types'
import { useNumberKeys } from './useNumberKeys'

/** Both tiles stay neutral white until Check, so colour never hints the answer. */
export function TrueFalse({ task, checked, onAnswer }: TaskViewProps<TrueFalseTask>) {
  const [picked, setPicked] = useState<boolean | null>(null)
  const pick = useCallback(
    (i: number) => {
      if (checked) return
      const v = i === 0
      sounds.pop()
      setPicked(v)
      onAnswer({ ready: true, correct: v === task.answer, given: v ? 'True' : 'False' })
    },
    [checked, onAnswer, task.answer],
  )
  useNumberKeys(2, !checked, pick)

  const stateFor = (v: boolean): OptionState => {
    if (!checked) return picked === v ? 'selected' : 'default'
    if (v === task.answer) return picked === v ? 'correct' : 'revealed'
    return picked === v ? 'wrong' : 'disabled'
  }

  return (
    <div className="task-tf">
      {[true, false].map((v, i) => (
        <OptionTile
          key={String(v)}
          className="tf"
          state={stateFor(v)}
          onClick={() => pick(i)}
          label={
            <>
              <Icon name={v ? 'check' : 'x'} size={32} />
              {v ? 'True' : 'False'}
            </>
          }
        />
      ))}
    </div>
  )
}
