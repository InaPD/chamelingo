import { useState, type DragEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { Button, StarRow, UsageMeter } from '../../components/ui'
import { mostMissed, roundScore, timeAgo } from '../../data/progress'
import { FREE_PAGES, store, useStoreVersion } from '../../data/store'
import { fileToDataUrl } from '../create/images'
import { useDraft } from '../create/draft'
import { useOnline } from './AppShell'
import { ChildAvatar } from './parts'
import { SetCard } from './SetCard'

const resetDate = () => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth() + 1, 1).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

/** B1: fast start for a new quiz, recent sets, what needs practice. */
export function Home() {
  useStoreVersion()
  const nav = useNavigate()
  const online = useOnline()
  const draft = useDraft()
  const [dragging, setDragging] = useState(false)
  const account = store.account()
  const children = store.listChildren()
  const sets = store.listSets()
  const rounds = store.listRounds()
  const used = store.pagesUsedThisMonth()
  const limitReached = used >= FREE_PAGES
  const firstRun = sets.length === 0

  // "Ready to practise": the child who played last, their most-missed set.
  const latest = rounds[0]
  const practise = (() => {
    for (const r of rounds) {
      const missed = mostMissed(rounds, sets, r.childId, 20)
      if (!missed.length) continue
      const set = missed[0].set
      const ids = missed.filter((m) => m.set.id === set.id).map((m) => m.task.id)
      return { child: store.getChild(r.childId), set, ids }
    }
    return null
  })()

  const onDrop = async (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'))
    if (!files.length || !online) return
    draft.reset()
    for (const f of files) draft.addPage(await fileToDataUrl(f))
    nav('/create/upload')
  }

  const hero = (
    <section className="hero">
      <Kitsi pose="snap" size={130} className="hero__kitsi" />
      <h2>{account.role === 'teacher' ? 'Make a class game' : 'Snap a new page'}</h2>
      <p>Photograph a textbook page and Kitsi turns it into a quiz.</p>
      <div className="hero__btns">
        {limitReached ? (
          <>
            <Button size="grownup" className="btn--white" icon="sparkles" onClick={() => nav('/me#upgrade')}>Upgrade to make more</Button>
            <span className="limit-note">You've used all {FREE_PAGES} free pages. More on {resetDate()}.</span>
          </>
        ) : (
          <>
            <Button size="grownup" className="btn--white" icon="camera" disabled={!online} title={online ? undefined : 'Needs internet'} onClick={() => (draft.reset(), nav('/create/snap'))}>
              Snap a page
            </Button>
            <button className="hero__ghost" disabled={!online} onClick={() => (draft.reset(), nav('/create/upload'))}>
              <Icon name="up" size={18} /> Upload
            </button>
          </>
        )}
      </div>
      {!online && <span className="hero__note">Snapping a page needs internet.</span>}
    </section>
  )

  return (
    <div
      className="page"
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault()
          setDragging(true)
        }
      }}
      onDragLeave={(e) => e.currentTarget === e.target && setDragging(false)}
      onDrop={onDrop}
    >
      {dragging && <div className="dropzone">Drop pages to make a quiz</div>}
      <header className="greet">
        <h1>Hi {account.name}</h1>
        <Link to="/me" aria-label="Your account" className="greet__me">
          <span className="child-av" style={{ width: 44, height: 44, background: 'var(--grape-l)', color: 'var(--grape-d)', fontWeight: 900 }}>{account.name[0]}</span>
        </Link>
      </header>

      {firstRun ? (
        <>
          {hero}
          <h2 className="t-title">How it works</h2>
          <ol className="howto">
            <li><span>1</span><div>Snap a page<small>Any textbook or worksheet page.</small></div></li>
            <li><span>2</span><div>Pick task types<small>Kitsi writes a mixed quiz.</small></div></li>
            <li><span>3</span><div>Hand over<small>Your child plays in kid mode.</small></div></li>
          </ol>
          <div className="pointer"><Kitsi pose="pointing" size={64} /> Start with the button above</div>
        </>
      ) : (
        <div className="cols">
          <div className="col">
            {hero}
            {children.length > 0 && (
              <div className="kids">
                {children.map((c) => (
                  <Link key={c.id} to={`/progress?child=${c.id}`} className="kid-chip">
                    <ChildAvatar child={c} size={36} />
                    {c.nickname}
                    <span className="kid-chip__streak"><Icon name="flame" size={16} />{c.streakDays}</span>
                  </Link>
                ))}
              </div>
            )}
            <div className="hide-desktop">{practise && <PractiseCard {...practise} />}</div>
            <section className="col" style={{ gap: 10 }}>
              <div className="section-head">
                <h2>Recent sets</h2>
                <Link to="/library">See all</Link>
              </div>
              <div className="sets sets--grid">
                {sets.slice(0, 6).map((s) => <SetCard key={s.id} set={s} rounds={rounds} />)}
              </div>
            </section>
          </div>
          <aside className="col">
            <div className="hide-phone">{practise && <PractiseCard {...practise} />}</div>
            {latest && <LatestResult roundId={latest.id} />}
            <div className="card hide-desktop"><UsageMeter used={Math.min(used, FREE_PAGES)} limit={FREE_PAGES} /></div>
          </aside>
        </div>
      )}
    </div>
  )
}

function PractiseCard({ child, set, ids }: { child?: { id: string; nickname: string }; set: { id: string; title: string }; ids: string[] }) {
  const nav = useNavigate()
  return (
    <div className="practise">
      <Kitsi pose="reading" size={56} />
      <p>
        <b>{child?.nickname ?? 'Someone'}</b> missed {ids.length} {ids.length === 1 ? 'task' : 'tasks'} in <b>{set.title}</b>.
      </p>
      <Button size="compact" onClick={() => nav(`/create/ready/${set.id}?practice=${ids.join(',')}${child ? `&child=${child.id}` : ''}`)}>Practise now</Button>
    </div>
  )
}

function LatestResult({ roundId }: { roundId: string }) {
  const r = store.getRound(roundId)
  const set = r && store.getSet(r.setId)
  const child = r && store.getChild(r.childId)
  if (!r || !set) return null
  const { correct, total } = roundScore(r)
  return (
    <div className="card">
      <div className="card__head"><h3>Latest result</h3></div>
      <Link to={`/results/${r.id}`} className="mini-result">
        {child && <ChildAvatar child={child} size={40} />}
        <div>
          <b>{child?.nickname ?? 'Player'} · {set.title}</b>
          <small>{timeAgo(r.startedAt)}{!r.finishedAt ? ' · stopped early' : ''}</small>
        </div>
        <span className="mini-score">{correct}/{r.finishedAt ? total : r.taskCount}</span>
      </Link>
      {r.stars && <StarRow stars={r.stars} size={22} />}
    </div>
  )
}
