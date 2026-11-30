import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { Button, StarRow } from '../../components/ui'
import { correctAnswerText, fmtDate, fmtDuration, roundScore } from '../../data/progress'
import { redoTask } from '../../data/quizApi'
import { store, useStoreVersion } from '../../data/store'
import type { QuizSet, Task } from '../../domain/types'
import { useDraft } from '../create/draft'
import { Sheet } from '../create/parts'
import { useOnline } from './AppShell'
import { Empty } from './parts'

const taskText = (t: Task) => (t.type === 'fillBlank' ? t.sentence : t.prompt)

/** E1: what the child got right and wrong, right after a round. */
export function Results() {
  useStoreVersion()
  const { roundId = '' } = useParams()
  const nav = useNavigate()
  const draft = useDraft()
  const online = useOnline()
  const [reporting, setReporting] = useState<Task | null>(null)
  // Tasks removed through a report stay visible here with a note.
  const [removed, setRemoved] = useState<Record<string, Task>>({})
  const round = store.getRound(roundId)
  const set = round && store.getSet(round.setId)
  const child = round && store.getChild(round.childId)

  if (!round || !set) {
    return (
      <div className="page">
        <Empty pose="neutral" title="Result not found" help="The set may have been deleted." action={<Button size="grownup" onClick={() => nav('/')}>Go home</Button>} />
      </div>
    )
  }

  const { correct, total } = roundScore(round)
  const finished = !!round.finishedAt
  const outOf = finished ? total : round.taskCount
  const answered = new Set(round.results.map((r) => r.taskId)).size
  const find = (id: string) => set.tasks.find((t) => t.id === id) ?? removed[id]
  const missed = round.results.filter((r) => !r.correct).map((r) => ({ res: r, task: find(r.taskId) })).filter((m) => m.task)
  const name = child?.nickname ?? 'Your child'
  const allRight = finished && missed.length === 0
  const practiceIds = missed.map((m) => m.task!.id).filter((id) => set.tasks.some((t) => t.id === id))

  return (
    <div className="page">
      <header className="page__head">
        <button className="page__back" aria-label="Back" onClick={() => nav(`/sets/${set.id}`)}><Icon name="back" size={24} /></button>
        <h1 className="t-muted" style={{ fontSize: 16 }}>Results</h1>
      </header>
      <div className="cols cols--left">
        <div className="col">
          <div className="card res-top">
            <h1>{name} played {set.title}</h1>
            <ScoreRing value={correct} total={outOf} />
            {round.stars && finished && <StarRow stars={round.stars} size={32} />}
            {!finished && <span className="stopped">Stopped at task {Math.min(answered + 1, round.taskCount)} of {round.taskCount}</span>}
            <div className="res-meta">
              <span><Icon name="clock" size={16} /> {fmtDuration(round.durationSeconds)}</span>
              <span>{fmtDate(round.startedAt)}</span>
              {round.kind === 'practice' && <span>Practice round</span>}
            </div>
            {!online && <span className="sync">Saved on this device. Will sync.</span>}
          </div>
          <div className="res-btns">
            {practiceIds.length > 0 && (
              <Button variant="grape" block onClick={() => nav(`/create/ready/${set.id}?practice=${practiceIds.join(',')}&child=${round.childId}`)}>Practise mistakes</Button>
            )}
            <Button size="grownup" variant="ghost" block icon="refresh" onClick={() => nav(`/create/ready/${set.id}?child=${round.childId}`)}>Play again</Button>
            <Button size="grownup" variant="ghost" block onClick={() => nav(`/sets/${set.id}`)}>Back to set</Button>
          </div>
        </div>

        <div className="col">
          {allRight ? (
            <div className="allright">
              <Kitsi pose="celebrating" size={110} />
              <b>No mistakes!</b>
              <p className="t-body">{name} knew every answer. Make a harder version?</p>
              <Button
                size="grownup"
                variant="green"
                icon="sparkles"
                disabled={!online}
                onClick={() => {
                  draft.loadSet(set, { difficulty: 'hard', asNew: true })
                  nav('/create/build')
                }}
              >
                Make it harder
              </Button>
            </div>
          ) : (
            <section className="card">
              <div className="card__head">
                <h3>{missed.length ? `Missed ${missed.length} ${missed.length === 1 ? 'task' : 'tasks'}` : 'No mistakes so far'}</h3>
              </div>
              <div className="list">
                {missed.map(({ res, task }) => (
                  <div key={res.taskId} className="miss">
                    <div className="miss__q">
                      <b>{taskText(task!)}</b>
                      {removed[task!.id] ? (
                        <span className="setrow__flag">Removed</span>
                      ) : (
                        <button className="miss__flag" onClick={() => setReporting(task!)} aria-label="Report a wrong task">
                          <Icon name="flag" size={16} /> Report
                        </button>
                      )}
                    </div>
                    {res.given && <span className="given">{res.given}</span>}
                    <span className="right">✓ {correctAnswerText(task!)}</span>
                    {task!.explanation && <span className="why">{task!.explanation}</span>}
                  </div>
                ))}
                {!missed.length && <p className="t-body t-muted">Everything answered so far was right.</p>}
              </div>
            </section>
          )}
        </div>
      </div>

      {reporting && (
        <ReportSheet
          set={set}
          task={reporting}
          onClose={() => setReporting(null)}
          onRemoved={(t) => setRemoved((r) => ({ ...r, [t.id]: t }))}
          onRestored={(t) =>
            setRemoved((r) => {
              const next = { ...r }
              delete next[t.id]
              return next
            })
          }
        />
      )}
    </div>
  )
}

function ScoreRing({ value, total }: { value: number; total: number }) {
  const r = 52
  const c = 2 * Math.PI * r
  const p = total ? value / total : 0
  return (
    <div className="ring" role="img" aria-label={`${value} of ${total} right`}>
      <svg width="132" height="132" viewBox="0 0 132 132">
        <circle cx="66" cy="66" r={r} fill="none" stroke="var(--sand)" strokeWidth="14" />
        <circle cx="66" cy="66" r={r} fill="none" stroke={p >= 0.85 ? 'var(--green)' : p >= 0.6 ? 'var(--sun)' : 'var(--coral)'} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${c * p} ${c}`} />
      </svg>
      <div className="ring__txt">
        <b>{value}/{total}</b>
        <small>right</small>
      </div>
    </div>
  )
}

const reasons = ['Wrong answer', 'Confusing question', 'Not on the page', 'Not suitable for kids', 'Other']

/** E4: report a wrong task. Sending takes it out of the set; then fix, replace or put it back. */
function ReportSheet({ set, task, onClose, onRemoved, onRestored }: { set: QuizSet; task: Task; onClose: () => void; onRemoved: (t: Task) => void; onRestored: (t: Task) => void }) {
  const nav = useNavigate()
  const draft = useDraft()
  const [reason, setReason] = useState('')
  const [note, setNote] = useState('')
  const [step, setStep] = useState<'pick' | 'done' | 'busy' | 'failed'>('pick')
  const index = set.tasks.findIndex((t) => t.id === task.id)

  const withTask = (t: Task) => {
    const tasks = [...(store.getSet(set.id)?.tasks ?? [])]
    tasks.splice(Math.max(0, index), 0, t)
    return tasks
  }

  const send = () => {
    store.reportTask({ setId: set.id, taskId: task.id, reason, note: note.trim() })
    store.updateSet(set.id, { tasks: set.tasks.filter((t) => t.id !== task.id) })
    onRemoved(task)
    setStep('done')
  }
  const putBack = () => {
    store.updateSet(set.id, { tasks: withTask(task) })
    onRestored(task)
    onClose()
  }
  const editIt = () => {
    const tasks = withTask(task)
    store.updateSet(set.id, { tasks })
    onRestored(task)
    draft.loadSet({ ...set, tasks })
    nav('/create/review')
  }
  const replace = async () => {
    setStep('busy')
    try {
      const pages = set.pageText ?? [{ page: 1, text: set.tasks.map((t) => t.sourceQuote ?? '').join(' ') }]
      const fresh = await redoTask({ pages, grade: set.grade ?? '', language: set.language ?? 'English' }, task, set.difficulty, set.tasks)
      if (!fresh) return setStep('failed')
      store.updateSet(set.id, { tasks: withTask(fresh) })
      onClose()
    } catch {
      setStep('failed')
    }
  }

  if (step !== 'pick') {
    return (
      <Sheet title="Report sent" onClose={onClose}>
        <div className="thanks">
          <Kitsi pose="happy" size={84} />
          <b>Thanks, we removed it from the set</b>
          <p className="t-body t-muted">Your child won't see this task again. What would you like instead?</p>
        </div>
        {step === 'failed' && <p className="inline-error">Couldn't make a new task. Check your connection and try again.</p>}
        <div className="thanks-btns">
          <Button size="grownup" icon="refresh" disabled={step === 'busy'} onClick={replace}>{step === 'busy' ? 'Making a new task…' : 'Replace with a new task'}</Button>
          <Button size="grownup" variant="ghost" icon="edit" disabled={step === 'busy'} onClick={editIt}>Fix it myself</Button>
          <Button size="grownup" variant="ghost" disabled={step === 'busy'} onClick={putBack}>Put it back as it was</Button>
          <button className="link-btn" style={{ alignSelf: 'center' }} onClick={onClose}>Leave it out</button>
        </div>
      </Sheet>
    )
  }

  return (
    <Sheet
      title="What's wrong?"
      onClose={onClose}
      footer={
        <div className="row-gap">
          <Button size="grownup" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button size="grownup" disabled={!reason} onClick={send}>Send</Button>
        </div>
      }
    >
      <p className="t-body">“{taskText(task)}”</p>
      <div className="reasons" role="radiogroup">
        {reasons.map((r) => (
          <label key={r} className={`reason ${reason === r ? 'on' : ''}`}>
            <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} />
            {r}
          </label>
        ))}
      </div>
      <label className="field">
        Note (optional)
        <textarea rows={2} value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="What should it say?" />
      </label>
    </Sheet>
  )
}
