import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { Button, Chip, KitsiAsks, Toast } from '../../components/ui'
import { redoTask } from '../../data/quizApi'
import { store } from '../../data/store'
import type { QuizSet, Task, TaskType } from '../../domain/types'
import { en } from '../../i18n/en'
import { FillBlank } from '../../quiz/tasks/FillBlank'
import { MatchPairs } from '../../quiz/tasks/MatchPairs'
import { MultipleChoice } from '../../quiz/tasks/MultipleChoice'
import { TrueFalse } from '../../quiz/tasks/TrueFalse'
import { effectiveAnalysis, useDraft } from './draft'
import { EditTaskSheet } from './EditTask'
import { FlowTopBar, Sheet, TypeIcon, taskTypeInfo } from './parts'

/** C8: the grown-up checks every task before a child sees it. */
export function Review() {
  const nav = useNavigate()
  const draft = useDraft()
  const a = effectiveAnalysis(draft)
  const [tasks, setTasks] = useState<Task[]>(() => draft.result?.tasks ?? [])
  const [title, setTitle] = useState(a?.title ?? 'My quiz')
  const [filter, setFilter] = useState<TaskType | 'all'>('all')
  const [selected, setSelected] = useState<string | null>(tasks[0]?.id ?? null)
  const [editing, setEditing] = useState<Task | null>(null)
  const [source, setSource] = useState<Task | null>(null)
  const [redoing, setRedoing] = useState<string[]>([])
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!draft.result || !a) nav('/create/build', { replace: true })
  }, [draft.result, a, nav])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])

  if (!draft.result || !a) return null
  const { requested, dropped } = draft.result
  const typesUsed = [...new Set(tasks.map((t) => t.type))]
  const shown = filter === 'all' ? tasks : tasks.filter((t) => t.type === filter)
  const sel = tasks.find((t) => t.id === selected) ?? tasks[0]

  const replace = (t: Task) => {
    setTasks((ts) => ts.map((x) => (x.id === t.id ? t : x)))
    setVersion((v) => v + 1)
  }
  const remove = (t: Task) => {
    const before = tasks
    setTasks(tasks.filter((x) => x.id !== t.id))
    setToast({ text: 'Task deleted', undo: () => setTasks(before) })
  }
  const move = (t: Task, d: -1 | 1) => {
    const i = tasks.indexOf(t)
    const j = i + d
    if (j < 0 || j >= tasks.length) return
    const next = [...tasks]
    ;[next[i], next[j]] = [next[j], next[i]]
    setTasks(next)
  }
  const redo = async (t: Task) => {
    setRedoing((r) => [...r, t.id])
    try {
      const fresh = await redoTask(a, t, draft.choices.difficulty, tasks)
      if (fresh) {
        setTasks((ts) => ts.map((x) => (x.id === t.id ? fresh : x)))
        if (selected === t.id) setSelected(fresh.id)
      } else setToast({ text: "Couldn't make a new one. Try again." })
    } catch {
      setToast({ text: "Couldn't make a new one. Try again." })
    } finally {
      setRedoing((r) => r.filter((id) => id !== t.id))
    }
  }

  const save = (): string => {
    const id = draft.savedSetId ?? `set-${Date.now().toString(36)}`
    const set: QuizSet = {
      id,
      accountId: 'acc-demo',
      title: title.trim() || a.title,
      subject: a.subject,
      grade: a.grade,
      topics: a.topics,
      difficulty: draft.choices.difficulty,
      pages: draft.pages.map((p) => ({ id: p.id, imageUrl: p.dataUrl, rotation: p.rotation })),
      tasks,
      createdAt: (draft.savedSetId && store.getSet(draft.savedSetId)?.createdAt) || new Date().toISOString(),
      pageText: a.pages,
      language: a.language,
    }
    store.saveSet(set)
    draft.setSavedSetId(id)
    return id
  }

  return (
    <div className="flow">
      <FlowTopBar
        title={<input className="title-input" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Quiz title" />}
        step={3}
        back="/create/build"
      />
      <main className="flow__main review">
        <section className="review__list">
          <p className="review__summary">
            {tasks.length} tasks · {typesUsed.length} {typesUsed.length === 1 ? 'type' : 'types'} · {capital(draft.choices.difficulty)}
          </p>
          {dropped.length > 0 && (
            <p className="warn-row">We made {requested - dropped.length} of {requested} tasks. {dropped.length} didn't pass our answer check.</p>
          )}
          <div className="filter-chips">
            <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>All</button>
            {typesUsed.map((t) => (
              <button key={t} className={filter === t ? 'on' : ''} onClick={() => setFilter(t)}>{taskTypeInfo[t].name}</button>
            ))}
          </div>
          {tasks.length === 0 && (
            <div className="empty">
              <Kitsi pose="sleepy" size={96} />
              <h3 className="t-title">No tasks left</h3>
              <Button size="grownup" onClick={() => nav('/create/build')}>Make more</Button>
            </div>
          )}
          {shown.map((t) => {
            const i = tasks.indexOf(t)
            const busy = redoing.includes(t.id)
            return (
              <article key={t.id} className={`tcard ${t.id === sel?.id ? 'tcard--sel' : ''} ${busy ? 'tcard--busy' : ''}`} onClick={() => setSelected(t.id)}>
                <div className="tcard__head">
                  <TypeIcon type={t.type} size={28} />
                  <span className="tcard__type">{i + 1}. {taskTypeInfo[t.type].name}</span>
                  <div className="tcard__move">
                    <button aria-label="Move up" disabled={i === 0} onClick={(e) => { e.stopPropagation(); move(t, -1) }}><Icon name="up" size={18} /></button>
                    <button aria-label="Move down" disabled={i === tasks.length - 1} onClick={(e) => { e.stopPropagation(); move(t, 1) }}><Icon name="down" size={18} /></button>
                  </div>
                </div>
                {busy ? (
                  <>
                    <div className="shimmer" />
                    <div className="shimmer shimmer--short" />
                  </>
                ) : (
                  <>
                    <p className="tcard__prompt">{t.type === 'fillBlank' ? t.sentence : t.prompt}</p>
                    <Answer task={t} />
                  </>
                )}
                <div className="tcard__actions">
                  {t.sourceQuote && (
                    <button className="link-btn" onClick={(e) => { e.stopPropagation(); setSource(t) }}>
                      <Icon name="page" size={16} /> From page {t.sourcePage ?? 1}
                    </button>
                  )}
                  <span className="grow" />
                  <button aria-label="Edit" title="Edit" onClick={(e) => { e.stopPropagation(); setEditing(t) }}><Icon name="edit" size={18} /></button>
                  <button aria-label="Make a new one" title="Make a new one" disabled={busy} onClick={(e) => { e.stopPropagation(); redo(t) }}><Icon name="refresh" size={18} /></button>
                  <button aria-label="Delete" title="Delete" onClick={(e) => { e.stopPropagation(); remove(t) }}><Icon name="trash" size={18} /></button>
                </div>
              </article>
            )
          })}
        </section>
        <aside className="review__preview" aria-label="Kid preview">
          <span className="t-label">Kid preview</span>
          <div className="phone">
            {sel ? (
              <div className="phone__screen" key={`${sel.id}-${version}`}>
                <div className="t-label kid-kind">{en.quiz.kind[sel.type]}</div>
                <KitsiAsks>{sel.prompt}</KitsiAsks>
                <PreviewTask task={sel} />
              </div>
            ) : null}
          </div>
          <p className="t-small t-muted">Try it: this works the way your child will see it.</p>
        </aside>
      </main>
      <footer className="flow__foot">
        <Button size="grownup" variant="ghost" disabled={!tasks.length} onClick={() => { save(); setToast({ text: 'Saved' }) }}>Save for later</Button>
        <Button size="kid" disabled={!tasks.length} onClick={() => nav(`/create/ready/${save()}`)}>Play now</Button>
      </footer>
      {editing && <EditTaskSheet task={editing} onClose={() => setEditing(null)} onSave={(t) => { replace(t); setEditing(null) }} />}
      {source && (
        <Sheet title="From your page" onClose={() => setSource(null)}>
          <blockquote className="paper">{source.sourceQuote}</blockquote>
          <p className="t-small t-muted">Page {source.sourcePage ?? 1}</p>
          <button className="link-btn link-btn--coral" onClick={() => { setSource(null); setToast({ text: 'Thanks. We’ll look at this task.' }) }}>
            <Icon name="flag" size={16} /> Looks wrong? Report
          </button>
        </Sheet>
      )}
      {toast && <div className="toast-wrap"><Toast onUndo={toast.undo && (() => { toast.undo!(); setToast(null) })}>{toast.text}</Toast></div>}
    </div>
  )
}

const capital = (s: string) => s[0].toUpperCase() + s.slice(1)

function Answer({ task: t }: { task: Task }) {
  switch (t.type) {
    case 'multipleChoice':
      return (
        <ul className="ans-list">
          {t.options.map((o, i) => (
            <li key={i} className={i === t.correctIndex ? 'ok' : ''}>{i === t.correctIndex && <Icon name="check" size={14} />}{o}</li>
          ))}
        </ul>
      )
    case 'trueFalse':
      return <p className="ans-ok"><Icon name="check" size={14} /> {t.answer ? 'True' : 'False'}</p>
    case 'matchPairs':
      return (
        <ul className="ans-pairs">
          {t.pairs.map((p, i) => <li key={i}><b>{p.left}</b> → {p.right}</li>)}
        </ul>
      )
    case 'fillBlank':
      return (
        <p className="ans-words">
          {t.wordBank.map((w) => <Chip key={w} tone={w === t.answer ? 'suggested' : 'subject'}>{w === t.answer ? `✓ ${w}` : w}</Chip>)}
        </p>
      )
  }
}

function PreviewTask({ task }: { task: Task }) {
  const [checked, setChecked] = useState(false)
  const [ready, setReady] = useState(false)
  const [round, setRound] = useState(0)
  const again = () => {
    setChecked(false)
    setReady(false)
    setRound((r) => r + 1)
  }
  const onAnswer = (x: { ready: boolean }) => setReady(x.ready)
  const view = (() => {
    switch (task.type) {
      case 'multipleChoice':
        return <MultipleChoice task={task} checked={checked} onAnswer={onAnswer} />
      case 'trueFalse':
        return <TrueFalse task={task} checked={checked} onAnswer={onAnswer} />
      case 'fillBlank':
        return <FillBlank task={task} checked={checked} onAnswer={onAnswer} />
      case 'matchPairs':
        return <MatchPairs task={task} onComplete={() => {}} />
    }
  })()
  return (
    <>
      <div className="phone__task" key={round}>{view}</div>
      {task.type !== 'matchPairs' && (
        <Button size="compact" block variant={checked ? 'ghost' : ready ? 'grape' : 'off'} onClick={() => (checked ? again() : ready && setChecked(true))}>
          {checked ? 'Try again' : en.quiz.check}
        </Button>
      )}
    </>
  )
}
