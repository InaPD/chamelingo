import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { Button, Chip, Segmented, Stepper } from '../../components/ui'
import { isPreviewMode } from '../../data/quizApi'
import type { Difficulty, Subject, TaskType } from '../../domain/types'
import { effectiveAnalysis, MAX_TASKS, useDraft } from './draft'
import { FlowTopBar, Sheet, TypeIcon, taskTypeInfo } from './parts'

const types: TaskType[] = ['multipleChoice', 'trueFalse', 'matchPairs', 'fillBlank']
const subjectName: Record<Subject, string> = { science: 'Science', maths: 'Maths', language: 'Language', history: 'History', other: 'Other' }
/** Rough minutes per task for the summary line. */
const minutesPer: Record<TaskType, number> = { multipleChoice: 0.5, trueFalse: 0.4, matchPairs: 1, fillBlank: 0.7 }

/** C5: "I read your page!" card + task-type picker. Reading streams in while the grown-up picks. */
export function Build() {
  const nav = useNavigate()
  const draft = useDraft()
  const { pages, analysis, startAnalysis, choices, setChoices } = draft
  const [editTopic, setEditTopic] = useState(false)
  const [nothingError, setNothingError] = useState(false)
  const a = effectiveAnalysis(draft)

  useEffect(() => {
    if (!pages.length && analysis.status !== 'done') nav('/create', { replace: true })
    else if (analysis.status === 'idle') startAnalysis()
  }, [pages.length, analysis.status, startAnalysis, nav])

  const total = types.reduce((s, t) => s + choices.counts[t], 0)
  const over = total > MAX_TASKS
  const minutes = Math.max(1, Math.round(types.reduce((s, t) => s + choices.counts[t] * minutesPer[t], 0)))
  const setCount = (t: TaskType, n: number) => {
    setNothingError(false)
    setChoices({ ...choices, counts: { ...choices.counts, [t]: n } })
  }
  const allOn = types.every((t) => choices.counts[t] > 0)
  const selectAll = () => setChoices({ ...choices, counts: Object.fromEntries(types.map((t) => [t, choices.counts[t] || 3])) as typeof choices.counts })

  const make = () => {
    if (total === 0) return setNothingError(true)
    if (over || analysis.status !== 'done' || !a?.readable) return
    draft.rememberChoices()
    nav('/create/making')
  }

  if (analysis.status === 'done' && !analysis.analysis.readable) {
    return (
      <div className="flow">
        <FlowTopBar title="Build the quiz" step={2} back="/create" />
        <main className="flow__main center">
          <Kitsi pose="oops" size={120} />
          <h2 className="t-title">I can't read this page</h2>
          <p className="t-body t-muted">{analysis.analysis.unreadableReason || 'No learning content found.'}</p>
          <div className="row-gap">
            <Button size="grownup" icon="camera" onClick={() => { draft.updatePages([]); nav('/create') }}>Retake photo</Button>
            <Button size="grownup" variant="ghost" onClick={() => nav('/create/pages')}>Try another page</Button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flow">
      <FlowTopBar title="Build the quiz" step={2} back="/create/pages" />
      <main className="flow__main build">
        <section className="build__left">
          <div className="strip strip--small">
            {pages.map((p, i) => (
              <button key={p.id} className="strip__page" onClick={() => nav('/create/pages')} aria-label={`Page ${i + 1}`}>
                <img src={p.dataUrl} alt="" style={{ transform: `rotate(${p.rotation * 90}deg)` }} />
              </button>
            ))}
          </div>
          <div className={`found ${analysis.status === 'running' ? 'found--loading' : ''}`}>
            <Kitsi pose={analysis.status === 'running' ? 'reading' : 'neutral'} size={58} />
            <div className="found__body">
              {analysis.status === 'running' && (
                <>
                  <b>Reading your page…</b>
                  <div className="shimmer" />
                  <div className="shimmer shimmer--short" />
                </>
              )}
              {analysis.status === 'error' && (
                <>
                  <b>Couldn't read the page</b>
                  <p className="t-small t-muted">{analysis.message}</p>
                  <Button size="compact" onClick={startAnalysis}>Try again</Button>
                </>
              )}
              {a && (
                <>
                  <b>I read your page!</b>
                  <div className="chips">
                    <Chip>{subjectName[a.subject]}</Chip>
                    {a.grade && <Chip tone="grade">{a.grade}</Chip>}
                    <Chip tone="topic">{a.title}</Chip>
                  </div>
                </>
              )}
            </div>
            {a && (
              <button className="found__edit" aria-label="Edit topic" onClick={() => setEditTopic(true)}>
                <Icon name="edit" size={20} />
              </button>
            )}
          </div>
          {a?.warnings.map((w) => (
            <p key={w} className="warn-row">{w}</p>
          ))}
          {isPreviewMode && (
            <p className="warn-row">Preview: Kitsi isn't connected to the AI yet, so every quiz is a sample about the water cycle.</p>
          )}
          <div className="build__group">
            <span className="t-label">Difficulty</span>
            <Segmented<Difficulty>
              value={choices.difficulty}
              onChange={(difficulty) => setChoices({ ...choices, difficulty })}
              options={[{ value: 'easy', label: 'Easy' }, { value: 'medium', label: 'Medium' }, { value: 'hard', label: 'Hard' }]}
            />
          </div>
          <div className="build__group">
            <span className="t-label">How to play</span>
            <Segmented<'kid' | 'class'>
              value={choices.mode}
              onChange={(mode) => mode === 'kid' && setChoices({ ...choices, mode })}
              options={[{ value: 'kid', label: 'Kid mode' }, { value: 'class', label: 'Class game (soon)' }]}
            />
          </div>
        </section>

        <section className="build__right">
          <div className="build__label">
            <span className="t-label">Task types</span>
            {!allOn && <button className="link-btn" onClick={selectAll}>Select all</button>}
          </div>
          {types.map((t) => {
            const info = taskTypeInfo[t]
            const n = choices.counts[t]
            return (
              <div key={t} className={`tt ${n ? 'tt--on' : 'tt--dim'}`}>
                <TypeIcon type={t} />
                <div className="tt__text">
                  <b>
                    {info.name} {a?.suggestedTypes.includes(t) && <Chip tone="suggested">Suggested</Chip>}
                  </b>
                  <small>{info.hint}</small>
                </div>
                <Stepper value={n} min={0} max={over ? n : 10} onChange={(v) => setCount(t, v)} />
              </div>
            )
          })}
          {nothingError && <p className="inline-error">Pick at least one task type</p>}
        </section>
      </main>
      <footer className="flow__foot flow__foot--summary">
        <span className={`tot ${over ? 'tot--over' : ''}`}>
          {over ? `Max ${MAX_TASKS} tasks per quiz` : <>About {minutes} {minutes === 1 ? 'minute' : 'minutes'} · <b>{total} tasks</b></>}
        </span>
        <Button size="kid" disabled={over || analysis.status !== 'done'} onClick={make}>
          {analysis.status === 'running' ? 'Reading…' : 'Make my quiz'}
        </Button>
      </footer>
      {editTopic && a && <TopicSheet onClose={() => setEditTopic(false)} />}
    </div>
  )
}

const grades = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7']
const languages = ['English', 'Macedonian', 'German', 'Serbian', 'Bulgarian', 'Albanian', 'Other']

/** C6: correct the detected subject, grade, language and title. */
function TopicSheet({ onClose }: { onClose: () => void }) {
  const draft = useDraft()
  const a = effectiveAnalysis(draft)!
  const [f, setF] = useState({ subject: a.subject, grade: a.grade, language: a.language, title: a.title })
  const save = () => {
    draft.setTopic(f)
    onClose()
  }
  return (
    <Sheet title="About this page" onClose={onClose} footer={<Button size="grownup" block onClick={save}>Save</Button>}>
      <p className="t-small t-muted">This helps Kitsi use the right words for the age.</p>
      <label className="field">
        <span>Subject</span>
        <select value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value as Subject })}>
          {Object.entries(subjectName).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
      <div className="field">
        <span>Grade</span>
        <div className="chip-pick">
          {grades.map((g) => (
            <button key={g} className={f.grade === g ? 'on' : ''} onClick={() => setF({ ...f, grade: g })}>{g.replace('Grade ', '')}</button>
          ))}
        </div>
      </div>
      <label className="field">
        <span>Language</span>
        <select value={languages.includes(f.language) ? f.language : 'Other'} onChange={(e) => setF({ ...f, language: e.target.value })}>
          {languages.map((l) => <option key={l}>{l}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Topic</span>
        <input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
      </label>
    </Sheet>
  )
}
