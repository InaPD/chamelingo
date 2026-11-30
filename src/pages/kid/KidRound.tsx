import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Kitsi } from '../../components/Mascot'
import { Button, FeedbackSheet, QuizTopBar, SpeechBubble } from '../../components/ui'
import { crownFlowers, crownStyleFor, store } from '../../data/store'
import { waterCycleSet } from '../../domain/mockData'
import type { ChildProfile, CrownStyle, Task } from '../../domain/types'
import { en } from '../../i18n/en'
import * as R from '../../quiz/round'
import { sounds, speak } from '../../quiz/sounds'
import { FillBlank } from '../../quiz/tasks/FillBlank'
import { MatchPairs } from '../../quiz/tasks/MatchPairs'
import { MultipleChoice } from '../../quiz/tasks/MultipleChoice'
import { TrueFalse } from '../../quiz/tasks/TrueFalse'
import { CrownMoment } from './CrownMoment'
import { ParentGate } from './ParentGate'
import { RoundComplete } from './RoundComplete'
import { RoundIntro } from './RoundIntro'
import { useKidLock } from './useKidLock'
import '../kid.css'

type Stage = 'intro' | 'task' | 'crown' | 'complete'
type Feedback = { correct: boolean; given?: string; mismatches?: number } | null

const SET_ID = 'set-water-cycle'

/** The kid-mode round: intro → tasks with feedback → flower → round complete. */
export function KidRound() {
  const { childId = '' } = useParams()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const [settings] = useState(store.settings)
  const set = store.getSet(params.get('set') ?? SET_ID) ?? store.listSets()[0] ?? waterCycleSet
  const [child, setChild] = useState<ChildProfile | undefined>(() => store.getChild(childId))
  // ?practice=id1,id2 starts a practice round with just those tasks (from results or the weekly report).
  const practiceIds = params.get('practice')?.split(',').filter(Boolean)
  const [practice, setPractice] = useState(!!practiceIds?.length)
  const [round, setRound] = useState(() => R.startRound(practiceIds?.length ? set.tasks.filter((t) => practiceIds.includes(t.id)) : set.tasks, settings.bringBackMistakes))
  const roundId = useRef(`r-${Date.now().toString(36)}`)
  const lastSaved = useRef<string | null>(null)
  const [stage, setStage] = useState<Stage>('intro')
  const [pending, setPending] = useState<{ ready: boolean; correct: boolean; given?: string }>({ ready: false, correct: false })
  const [feedback, setFeedback] = useState<Feedback>(null)
  const [gate, setGate] = useState(false)
  const [summary, setSummary] = useState<R.RoundSummary | null>(null)

  const openGate = useCallback(() => setGate(true), [])
  useKidLock(openGate)

  const task = R.currentTask(round)
  const retry = R.isRetry(round)

  // Crown the child is wearing right now.
  const crown = useMemo(() => wornCrown(child), [child])

  const check = useCallback(() => {
    if (!pending.ready || feedback) return
    setFeedback({ correct: pending.correct, given: pending.given })
    if (pending.correct) sounds.chime()
    else sounds.soft()
  }, [pending, feedback])

  const onMatchDone = useCallback((mismatches: number) => {
    setFeedback({ correct: true, mismatches })
  }, [])

  const advance = useCallback(() => {
    if (!feedback) return
    let r = R.answer(round, feedback.correct, feedback.mismatches, feedback.given)
    r = R.next(r)
    setFeedback(null)
    setPending({ ready: false, correct: false })
    if (R.isFinished(r)) {
      setSummary(R.summarize(r))
      const sum = R.summarize(r)
      const updated = store.saveRound({
        id: roundId.current,
        setId: set.id,
        childId,
        kind: practice ? 'practice' : 'normal',
        startedAt: new Date(r.startedAt).toISOString(),
        finishedAt: new Date().toISOString(),
        results: r.results,
        taskCount: sum.total,
        durationSeconds: sum.seconds,
        stars: sum.stars,
      })
      lastSaved.current = roundId.current
      setChild(updated)
      sounds.fanfare()
      setStage('crown')
    }
    setRound(r)
  }, [feedback, round, childId, set.id, practice])

  // Read-aloud starts by itself on Easy sets (setting), so non-readers can play.
  useEffect(() => {
    if (stage === 'task' && task && !feedback && settings.readAloudEasy && set.difficulty === 'easy') speak(spoken(task))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, task?.id, round.index])

  // D3: if the app is closed during kid mode, reopening it comes back here, not to the grown-up app.
  useEffect(() => {
    store.setKidActive(location.hash.slice(1))
    return () => store.setKidActive(null)
  }, [])

  // Enter = Check, or Continue when a sheet is open.
  useEffect(() => {
    if (stage !== 'task' || gate) return
    const h = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return
      e.preventDefault()
      if (feedback) advance()
      else check()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [stage, gate, feedback, advance, check])

  if (!child) {
    return (
      <div className="kid-page">
        <div className="kid-center">
          <p className="t-body">That player wasn't found.</p>
          <Button onClick={() => nav('/play')}>Back</Button>
        </div>
      </div>
    )
  }

  const startPractice = () => {
    if (!summary) return
    const tasks = set.tasks.filter((t) => summary.mistakes.includes(t.id))
    setPractice(true)
    roundId.current = `r-${Date.now().toString(36)}`
    setRound(R.startRound(tasks, settings.bringBackMistakes))
    setStage('intro')
  }

  /** Leaving saves an unfinished round (no flower) and shows the grown-up the results. */
  const leave = () => {
    if (stage === 'task' && round.results.length > 0) {
      store.saveRound({
        id: roundId.current,
        setId: set.id,
        childId,
        kind: practice ? 'practice' : 'normal',
        startedAt: new Date(round.startedAt).toISOString(),
        results: round.results,
        taskCount: new Set(round.queue.map((t) => t.id)).size,
        durationSeconds: Math.round((Date.now() - round.startedAt) / 1000),
      })
      lastSaved.current = roundId.current
    }
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    nav(lastSaved.current && (stage !== 'intro' || round.results.length) ? `/results/${lastSaved.current}` : '/', { replace: true })
  }
  const inARow = feedback?.correct ? round.inARow + 1 : 0
  const finishedCrown = child ? { flowers: crownFlowers(child.roundsFinished) || 7, style: crownStyleFor(child.roundsFinished - 1) } : null

  return (
    <div className="kid-page">
      <div className={`kid-stage kid-stage--${stage}`}>
        {stage === 'intro' && (
          <RoundIntro
            title={set.title}
            subject={set.subject}
            taskCount={round.queue.length}
            practice={practice}
            crown={crown}
            onStart={() => setStage('task')}
          />
        )}

        {stage === 'task' && task && (
          <>
            <QuizTopBar progress={R.progress(round)} streak={child.streakDays} onClose={openGate} />
            <div className="task-body" key={`${task.id}-${round.index}`}>
              <div className="task-ask">
                <div className="t-label kid-kind">
                  {retry ? 'Try again · ' : ''}
                  {en.quiz.kind[task.type]}
                </div>
                <div className="ask">
                  <Kitsi pose="neutral" size={92} subject={set.subject} crown={crown} className="ask__kitsi" />
                  <SpeechBubble big={task.type === 'trueFalse'} onSpeak={() => speak(spoken(task))}>
                    {task.prompt}
                  </SpeechBubble>
                </div>
              </div>
              <div className="task-area">
                <TaskView task={task} checked={!!feedback} onAnswer={setPending} onMatchDone={onMatchDone} />
              </div>
            </div>
            {task.type !== 'matchPairs' && (
              <div className="kid-foot">
                <Button block variant={pending.ready ? 'grape' : 'off'} onClick={check}>
                  {en.quiz.check}
                </Button>
              </div>
            )}
            <MarginKitsi subject={set.subject} crown={crown} pose={feedback ? (feedback.correct ? 'happy' : 'oops') : 'neutral'} />
          </>
        )}

        {stage === 'crown' && finishedCrown && (
          <CrownMoment flowers={finishedCrown.flowers} style={finishedCrown.style} subject={set.subject} onDone={() => setStage('complete')} />
        )}

        {stage === 'complete' && summary && (
          <RoundComplete
            title={set.title}
            subject={set.subject}
            summary={summary}
            streakDays={child.streakDays}
            crown={crown}
            onPractice={practice ? undefined : startPractice}
            onDone={openGate}
          />
        )}
      </div>

      {stage === 'task' && task && feedback && (
        <Sheet
          task={task}
          feedback={feedback}
          retry={retry || !settings.bringBackMistakes}
          showAnswer={settings.showAnswer}
          inARow={inARow}
          index={round.index}
          kitsi={
            <Kitsi
              pose={feedback.correct ? 'happy' : 'oops'}
              size={128}
              subject={feedback.correct && inARow >= 3 ? 'rainbow' : set.subject}
              crown={crown}
            />
          }
          onContinue={advance}
        />
      )}

      {gate && (
        <ParentGate
          onBack={() => setGate(false)}
          onLeave={leave}
          onSettings={() => nav('/me', { replace: true })}
        />
      )}
    </div>
  )
}

function TaskView({ task, checked, onAnswer, onMatchDone }: {
  task: Task
  checked: boolean
  onAnswer: (a: { ready: boolean; correct: boolean; given?: string }) => void
  onMatchDone: (m: number) => void
}) {
  switch (task.type) {
    case 'multipleChoice':
      return <MultipleChoice task={task} checked={checked} onAnswer={onAnswer} />
    case 'trueFalse':
      return <TrueFalse task={task} checked={checked} onAnswer={onAnswer} />
    case 'fillBlank':
      return <FillBlank task={task} checked={checked} onAnswer={onAnswer} />
    case 'matchPairs':
      return <MatchPairs task={task} onComplete={onMatchDone} />
  }
}

function Sheet({ task, feedback, retry, showAnswer, inARow, index, kitsi, onContinue }: {
  task: Task
  feedback: NonNullable<Feedback>
  retry: boolean
  showAnswer: boolean
  inARow: number
  index: number
  kitsi: React.ReactNode
  onContinue: () => void
}) {
  if (feedback.correct) {
    const title = inARow >= 3 && inARow % 3 === 0 ? en.quiz.inARow(inARow) : en.quiz.correctTitles[index % en.quiz.correctTitles.length]
    const message =
      task.type === 'matchPairs'
        ? feedback.mismatches
          ? `All ${task.pairs.length} pairs matched.`
          : `All ${task.pairs.length} pairs matched on the first try.`
        : task.explanation ?? 'You got it.'
    return <FeedbackSheet kind="correct" title={title} message={message} xp={10} kitsi={kitsi} buttonLabel={en.quiz.continue} onContinue={onContinue} />
  }
  return (
    <FeedbackSheet
      kind="oops"
      title={en.quiz.oopsTitles[index % en.quiz.oopsTitles.length]}
      kitsi={kitsi}
      message={
        <>
          {showAnswer ? <>{en.quiz.theAnswerIs} <b>{correctAnswer(task)}</b>. {task.explanation}</> : null}
          {!retry && <span className="sheet__later"> {en.quiz.tryAgainLater}</span>}
        </>
      }
      buttonLabel={en.quiz.gotIt}
      onContinue={onContinue}
    />
  )
}

/** Big Kitsi in the left margin on desktop (inline Kitsi is hidden there). */
function MarginKitsi({ subject, crown, pose }: { subject: Parameters<typeof Kitsi>[0]['subject']; crown: { flowers: number; style: CrownStyle }; pose: 'neutral' | 'happy' | 'oops' }) {
  return (
    <div className="margin-kitsi" aria-hidden="true">
      <Kitsi pose={pose} size={200} subject={subject} crown={crown} />
    </div>
  )
}

function correctAnswer(task: Task): string {
  switch (task.type) {
    case 'multipleChoice':
      return task.options[task.correctIndex]
    case 'trueFalse':
      return task.answer ? 'true' : 'false'
    case 'fillBlank':
      return task.answer
    case 'matchPairs':
      return ''
  }
}

function spoken(task: Task): string {
  switch (task.type) {
    case 'multipleChoice':
      return `${task.prompt} ${task.options.map((o, i) => `${'ABCD'[i]}: ${o}.`).join(' ')}`
    case 'fillBlank':
      return `${task.sentence.replace('___', 'blank')} Words: ${task.wordBank.join(', ')}.`
    default:
      return task.prompt
  }
}

/** The crown Kitsi wears now: the growing one, or the last earned crown when a new one hasn't started. */
function wornCrown(child?: ChildProfile): { flowers: number; style: CrownStyle } {
  if (!child) return { flowers: 0, style: 'daisy' }
  const n = crownFlowers(child.roundsFinished)
  if (n === 0 && child.roundsFinished > 0) return { flowers: 7, style: crownStyleFor(child.roundsFinished - 1) }
  return { flowers: n, style: crownStyleFor(child.roundsFinished) }
}
