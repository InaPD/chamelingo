import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Button, Toast } from '../../components/ui'
import type { QuizSet, Subject } from '../../domain/types'
import { store, useStoreVersion } from '../../data/store'
import { Sheet } from '../create/parts'
import { ChildAvatar, ConfirmDialog, Empty, subjectName, useToast } from './parts'
import { SetCard } from './SetCard'

type Sort = 'recent' | 'az' | 'played'

/** B2: all saved sets with search, filters and sort. */
export function Library() {
  useStoreVersion()
  const nav = useNavigate()
  const sets = store.listSets()
  const rounds = store.listRounds()
  const children = store.listChildren()
  const [q, setQ] = useState('')
  const [subject, setSubject] = useState<Subject | null>(null)
  const [childId, setChildId] = useState<string | null>(null)
  const [mistakes, setMistakes] = useState(false)
  const [sort, setSort] = useState<Sort>('recent')
  const [renaming, setRenaming] = useState<QuizSet | null>(null)
  const [deleting, setDeleting] = useState<QuizSet | null>(null)
  const [toast, setToast] = useToast()

  const withMistakes = useMemo(() => {
    const s = new Set<string>()
    for (const r of rounds) if ((!childId || r.childId === childId) && r.results.some((x) => !x.correct)) s.add(r.setId)
    return s
  }, [rounds, childId])

  const subjects = [...new Set(sets.map((s) => s.subject))]
  const played = (id: string) => rounds.filter((r) => r.setId === id).length
  const needle = q.trim().toLowerCase()
  const shown = sets
    .filter((s) => !needle || s.title.toLowerCase().includes(needle) || s.topics.some((t) => t.toLowerCase().includes(needle)))
    .filter((s) => !subject || s.subject === subject)
    .filter((s) => !childId || rounds.some((r) => r.setId === s.id && r.childId === childId))
    .filter((s) => !mistakes || withMistakes.has(s.id))
    .sort((a, b) => (sort === 'az' ? a.title.localeCompare(b.title) : sort === 'played' ? played(b.id) - played(a.id) : b.createdAt.localeCompare(a.createdAt)))
  const filtered = !!(needle || subject || childId || mistakes)

  return (
    <div className="page">
      <header className="page__head">
        <h1>Library</h1>
        <Button size="compact" icon="camera" onClick={() => nav('/create')}>New quiz</Button>
      </header>

      {sets.length === 0 ? (
        <Empty title="No quizzes yet" help="Snap a textbook page and Kitsi will make the first one." action={<Button size="grownup" icon="camera" onClick={() => nav('/create')}>Snap a page</Button>} />
      ) : (
        <>
          <div className="lib-tools">
            <label className="search">
              <Icon name="search" size={18} />
              <input type="search" placeholder="Search sets and topics" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
            </label>
            <label className="sort">
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort">
                <option value="recent">Recent</option>
                <option value="az">A to Z</option>
                <option value="played">Most played</option>
              </select>
            </label>
          </div>
          <div className="fchips" role="toolbar" aria-label="Filters">
            <button className={`fchip ${mistakes ? 'on' : ''}`} aria-pressed={mistakes} onClick={() => setMistakes(!mistakes)}>Has mistakes</button>
            {subjects.map((s) => (
              <button key={s} className={`fchip ${subject === s ? 'on' : ''}`} aria-pressed={subject === s} onClick={() => setSubject(subject === s ? null : s)}>{subjectName[s]}</button>
            ))}
            {children.length > 1 && children.map((c) => (
              <button key={c.id} className={`fchip ${childId === c.id ? 'on' : ''}`} aria-pressed={childId === c.id} onClick={() => setChildId(childId === c.id ? null : c.id)}>
                <ChildAvatar child={c} size={26} /> {c.nickname}
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <Empty
              pose="neutral"
              title={needle ? `Nothing called “${q.trim()}”` : 'No sets match these filters'}
              help="Try another word or clear the filters."
              action={<Button size="grownup" variant="ghost" onClick={() => (setQ(''), setSubject(null), setChildId(null), setMistakes(false))}>Clear search and filters</Button>}
            />
          ) : (
            <>
              {filtered && <p className="t-small t-muted">{shown.length} of {sets.length} sets</p>}
              <div className="sets sets--grid4">
                {shown.map((s) => (
                  <SetCard
                    key={s.id}
                    set={s}
                    rounds={rounds}
                    hasMistakes={withMistakes.has(s.id)}
                    actions={{
                      onRename: () => setRenaming(s),
                      onDuplicate: () => {
                        const c = store.duplicateSet(s.id)
                        if (c) setToast({ text: `Made “${c.title}”` })
                      },
                      onDelete: () => setDeleting(s),
                    }}
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}

      {renaming && <RenameSheet set={renaming} onClose={() => setRenaming(null)} />}
      {deleting && (
        <ConfirmDialog
          title={`Delete “${deleting.title}”?`}
          body="It leaves your library. You can undo for 5 seconds."
          confirm="Delete"
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            const undo = store.deleteSet(deleting.id)
            setToast({ text: 'Set deleted', undo })
            setDeleting(null)
          }}
        />
      )}
      {toast && (
        <div className="toast-wrap">
          <Toast onUndo={toast.undo && (() => (toast.undo!(), setToast(null)))}>{toast.text}</Toast>
        </div>
      )}
    </div>
  )
}

export function RenameSheet({ set, onClose }: { set: QuizSet; onClose: () => void }) {
  const [title, setTitle] = useState(set.title)
  const save = () => {
    if (title.trim()) store.updateSet(set.id, { title: title.trim() })
    onClose()
  }
  return (
    <Sheet
      title="Rename set"
      onClose={onClose}
      footer={
        <div className="row-gap">
          <Button size="grownup" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button size="grownup" disabled={!title.trim()} onClick={save}>Save</Button>
        </div>
      }
    >
      <label className="field">
        Title
        <input autoFocus value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} />
      </label>
    </Sheet>
  )
}
