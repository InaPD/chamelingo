import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Button, StarRow, Toast } from '../../components/ui'
import { correctAnswerText, fmtDate, fmtDuration, mostMissed, roundScore } from '../../data/progress'
import { store, useStoreVersion } from '../../data/store'
import { useDraft } from '../create/draft'
import { ChildAvatar, ConfirmDialog, Empty, SetCover, SubjectChips, useToast } from './parts'

const difficultyName = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

/** B3: everything about one set and the launch point to play it. */
export function SetDetail() {
  useStoreVersion()
  const { id = '' } = useParams()
  const nav = useNavigate()
  const draft = useDraft()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [toast, setToast] = useToast()
  const set = store.getSet(id)
  if (!set) {
    return (
      <div className="page">
        <Empty pose="neutral" title="This set is gone" help="It may have been deleted." action={<Button size="grownup" onClick={() => nav('/library')}>Go to Library</Button>} />
        {toast && <div className="toast-wrap"><Toast onUndo={toast.undo && (() => (toast.undo!(), setToast(null)))}>{toast.text}</Toast></div>}
      </div>
    )
  }

  const rounds = store.listRounds().filter((r) => r.setId === set.id)
  const children = store.listChildren()
  const tricky = mostMissed(rounds, [set], undefined, 3)
  const finished = rounds.filter((r) => r.finishedAt)
  const best = finished.length ? Math.max(...finished.map((r) => roundScore(r).correct)) : 0
  const avgStars = finished.length ? finished.reduce((n, r) => n + (r.stars ?? 0), 0) / finished.length : 0
  const perChild = children
    .map((c) => ({ c, rs: finished.filter((r) => r.childId === c.id) }))
    .filter((x) => x.rs.length)
    .map((x) => ({ child: x.c, best: Math.max(...x.rs.map((r) => roundScore(r).correct)) }))

  const edit = () => {
    draft.loadSet(set)
    nav('/create/review')
  }

  return (
    <div className="page">
      <header className="page__head">
        <button className="page__back" aria-label="Back" onClick={() => nav(-1)}><Icon name="back" size={24} /></button>
        <h1 className="t-muted" style={{ fontSize: 16 }}>Set</h1>
      </header>
      <div className="cols cols--left">
        <div className="col">
          <div className="sd-head">
            <SetCover set={set} size="lg" />
            <input
              className="title-input"
              defaultValue={set.title}
              key={set.title}
              aria-label="Set title"
              maxLength={60}
              onBlur={(e) => e.target.value.trim() && e.target.value !== set.title && store.updateSet(set.id, { title: e.target.value.trim() })}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            />
            <SubjectChips set={set} />
            <span className="sd-meta">{set.tasks.length} tasks · {difficultyName[set.difficulty]} · made {fmtDate(set.createdAt)}</span>
          </div>
          <div className="sd-actions">
            <Button variant="grape" block icon="star" onClick={() => nav(`/create/ready/${set.id}`)}>Play in kid mode</Button>
            <div className="row">
              <Button size="grownup" variant="ghost" disabled title="Coming soon">Class game <span className="soon">soon</span></Button>
              <Button size="grownup" variant="ghost" icon="print" disabled title="Coming soon">Print <span className="soon">soon</span></Button>
            </div>
            <div className="row">
              <Button size="grownup" variant="ghost" icon="edit" onClick={edit}>Edit tasks</Button>
              <Button
                size="grownup"
                variant="ghost"
                icon="sparkles"
                onClick={() => {
                  draft.loadSet(set, { asNew: true })
                  nav('/create/build')
                }}
              >
                Make more
              </Button>
            </div>
          </div>
        </div>

        <div className="col">
          {rounds.length === 0 ? (
            <div className="card">
              <Empty pose="pointing" title="Not played yet" help="Hand the device to your child to see scores and tricky tasks here." />
            </div>
          ) : (
            <>
              <div className="stats">
                <div className="gstat"><b>{rounds.length}</b><small>times played</small></div>
                <div className="gstat"><b>{finished.length ? `${best}/${set.tasks.length}` : '–'}</b><small>best score</small></div>
                <div className="gstat"><b>{avgStars ? avgStars.toFixed(1) : '–'}</b><small>average stars</small></div>
              </div>
              {perChild.length > 1 && (
                <div className="perchild">
                  {perChild.map(({ child, best }) => (
                    <span key={child.id}><ChildAvatar child={child} size={26} /> {child.nickname} · best {best}</span>
                  ))}
                </div>
              )}

              {tricky.length > 0 && (
                <section className="card">
                  <div className="card__head">
                    <h3>Tricky tasks</h3>
                    <Button size="compact" onClick={() => nav(`/create/ready/${set.id}?practice=${tricky.map((t) => t.task.id).join(',')}`)}>Practise these</Button>
                  </div>
                  <div className="list">
                    {tricky.map(({ task, misses, attempts }) => (
                      <div key={task.id} className="tricky">
                        <b>{task.type === 'fillBlank' ? task.sentence : task.prompt}</b>
                        <span className="ans">✓ {correctAnswerText(task)}</span>
                        <small>Missed {misses} of {attempts} times</small>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section className="card">
                <div className="card__head"><h3>Play history</h3></div>
                <div className="list">
                  {rounds.map((r) => {
                    const child = store.getChild(r.childId)
                    const { correct, total } = roundScore(r)
                    return (
                      <Link key={r.id} to={`/results/${r.id}`} className="hist">
                        {child && <ChildAvatar child={child} size={36} />}
                        <div className="hist__txt">
                          <b>{child?.nickname ?? 'Player'}{r.kind === 'practice' ? ' · practice' : ''}</b>
                          <small>{fmtDate(r.startedAt)} · {fmtDuration(r.durationSeconds)}{r.finishedAt ? '' : ` · stopped at ${total + 1} of ${r.taskCount}`}</small>
                        </div>
                        {r.stars && <StarRow stars={r.stars} size={16} />}
                        <span className={`hist__score ${r.finishedAt ? '' : 'part'}`}>{correct}/{r.finishedAt ? total : r.taskCount}</span>
                      </Link>
                    )
                  })}
                </div>
              </section>
            </>
          )}

          <section className="card danger-zone">
            <div className="card__head"><h3>Delete set</h3></div>
            <p className="t-muted">Removes the set from your library. Past scores stay in progress.</p>
            <div><Button size="compact" variant="coral" icon="trash" onClick={() => setConfirmDelete(true)}>Delete set</Button></div>
          </section>
        </div>
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title={`Delete “${set.title}”?`}
          body="You can undo for 5 seconds."
          confirm="Delete"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            const undo = store.deleteSet(set.id)
            setConfirmDelete(false)
            setToast({ text: 'Set deleted', undo })
          }}
        />
      )}
    </div>
  )
}
