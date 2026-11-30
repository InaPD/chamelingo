import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, FeedbackSheet, KitsiAsks, OptionTile, QuizTopBar, type OptionState } from '../components/ui'
import { waterCycleSet } from '../domain/mockData'
import type { MultipleChoiceTask } from '../domain/types'
import { en } from '../i18n/en'
import './kid.css'

/**
 * Phase 0 acceptance test: mockup 3 (multiple choice) rebuilt from design-system
 * components only. Becomes the real D3 quiz shell in Phase 1.
 */
export function QuizDemo() {
  const task = waterCycleSet.tasks[0] as MultipleChoiceTask
  const [picked, setPicked] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const correct = picked === task.correctIndex

  const reset = () => {
    setPicked(null)
    setChecked(false)
  }

  // Desktop shortcuts: 1-4 pick, Enter checks.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (checked) return
      const n = Number(e.key)
      if (n >= 1 && n <= task.options.length) setPicked(n - 1)
      if (e.key === 'Enter' && picked !== null) setChecked(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [checked, picked, task.options.length])

  const stateFor = (i: number): OptionState => {
    if (!checked) return picked === i ? 'selected' : 'default'
    if (i === task.correctIndex) return picked === i ? 'correct' : 'revealed'
    if (i === picked) return 'wrong'
    return 'disabled'
  }

  return (
    <div className="kid-page">
      <div className="kid-stage">
        <QuizTopBar progress={0.4} streak={4} onClose={() => history.back()} />
        <div className="t-label kid-kind">{en.quiz.kind.multipleChoice}</div>
        <KitsiAsks onSpeak={() => speak(task.prompt)}>{task.prompt}</KitsiAsks>
        <div className="kid-opts">
          {task.options.map((o, i) => (
            <OptionTile key={o} label={o} keyBadge={'ABCD'[i]} state={stateFor(i)} onClick={() => !checked && setPicked(i)} />
          ))}
        </div>
        <div className="kid-foot">
          <Button block variant={picked === null ? 'off' : 'grape'} onClick={() => setChecked(true)}>
            {en.quiz.check}
          </Button>
        </div>
        <Link to="/" className="kid-back">← Design system</Link>
      </div>
      {checked &&
        (correct ? (
          <FeedbackSheet kind="correct" title={en.quiz.correctTitles[0]} message="The sun heats the water and it rises as vapour." xp={10} buttonLabel={en.quiz.continue} onContinue={reset} />
        ) : (
          <FeedbackSheet
            kind="oops"
            title={en.quiz.oopsTitles[0]}
            message={
              <>
                {en.quiz.theAnswerIs} <b>{task.options[task.correctIndex].toLowerCase()}</b>. {en.quiz.tryAgainLater}
              </>
            }
            buttonLabel={en.quiz.gotIt}
            onContinue={reset}
          />
        ))}
    </div>
  )
}

function speak(text: string) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text))
  }
}
