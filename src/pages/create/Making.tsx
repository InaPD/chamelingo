import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { Button } from '../../components/ui'
import { generateQuiz, QuizApiError } from '../../data/quizApi'
import { effectiveAnalysis, useDraft } from './draft'

const tips = [
  'Tip: tap "From page 1" on any task to see the sentence it came from.',
  'Tip: you can fix any question before your child sees it.',
  'Tip: wrong answers come back once at the end of the round.',
]

/** C7: holds attention for 10 to 25 s while the quiz is written and checked. */
export function Making() {
  const nav = useNavigate()
  const draft = useDraft()
  const a = effectiveAnalysis(draft)
  const total = Object.values(draft.choices.counts).reduce((s, n) => s + n, 0)
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const started = useRef(0)

  useEffect(() => {
    if (!a) {
      nav('/create/build', { replace: true })
      return
    }
    let live = true
    setError(null)
    started.current = Date.now()
    const timer = setInterval(() => setElapsed((Date.now() - started.current) / 1000), 200)
    generateQuiz(a, draft.choices)
      .then((r) => {
        if (!live) return
        if (!r.tasks.length) throw new QuizApiError("Couldn't create the quiz.", true)
        draft.setResult(r)
        nav('/create/review', { replace: true })
      })
      .catch((e) => live && setError(e instanceof Error ? e.message : "Couldn't create the quiz."))
      .finally(() => clearInterval(timer))
    return () => {
      live = false
      clearInterval(timer)
    }
    // Run once per attempt; the draft doesn't change while this screen is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt])

  if (error) {
    return (
      <div className="making">
        <Kitsi pose="oops" size={140} />
        <h2 className="t-title">Couldn't create the quiz</h2>
        <p className="t-body t-muted">{error} Your photos and choices are kept.</p>
        <div className="making__actions">
          <Button size="grownup" onClick={() => setAttempt((n) => n + 1)}>Try again</Button>
          <Button size="grownup" variant="ghost" onClick={() => nav('/create/build', { replace: true })}>Change choices</Button>
        </div>
      </div>
    )
  }

  // Feels determinate: fast at first, slowing towards 95% around 25 s.
  const pct = Math.min(95, 100 * (1 - Math.exp(-elapsed / 9)))
  const steps = [
    { label: 'Reading your pages', done: true },
    { label: `Writing ${total} tasks`, done: elapsed > 14 },
    { label: 'Checking answers', done: false },
  ]
  return (
    <div className="making">
      <Kitsi pose="reading" size={150} />
      <h2 className="t-title">Making your quiz…</h2>
      <div className="making__bar"><i style={{ width: `${pct}%` }} /></div>
      <ul className="making__steps">
        {steps.map((s, i) => (
          <li key={s.label} className={s.done ? 'done' : i === steps.findIndex((x) => !x.done) ? 'now' : ''}>
            <span>{s.done ? <Icon name="check" size={16} /> : i + 1}</span>
            {s.label}
          </li>
        ))}
      </ul>
      {elapsed > 30 && <p className="t-body t-muted">Taking a bit longer than usual…</p>}
      <p className="making__tip">{tips[Math.floor(elapsed / 6) % tips.length]}</p>
    </div>
  )
}
