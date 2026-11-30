import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Kitsi } from '../../components/Mascot'
import { avatarVariants } from '../../components/mascotArt'
import { Button } from '../../components/ui'
import { accuracyBySubject, correctAnswerText, fmtDate, isoDay, mostMissed, playedDays, roundsInRange, setStrength, weekStart } from '../../data/progress'
import { crownFlowers, crownStyleFor, store, useStoreVersion } from '../../data/store'
import type { Task } from '../../domain/types'
import { Bar, ChildAvatar, Empty, SetCover, subjectName, WeekDots } from './parts'

const taskText = (t: Task) => (t.type === 'fillBlank' ? t.sentence : t.prompt)

/** E2: the longer-term picture per child. Free at launch: no locked parts. */
export function Progress() {
  useStoreVersion()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const children = store.listChildren()
  const child = children.find((c) => c.id === params.get('child')) ?? children[0]

  if (!child) {
    return (
      <div className="page">
        <header className="page__head"><h1>Progress</h1></header>
        <Empty title="Add a child first" help="Progress belongs to a child profile." action={<Button size="grownup" onClick={() => nav('/me')}>Add a child</Button>} />
      </div>
    )
  }

  const rounds = store.listRounds()
  const sets = store.listSets()
  const mine = rounds.filter((r) => r.childId === child.id)
  const week = weekStart()
  const thisWeek = roundsInRange(rounds, child.id, week, new Date(week.getTime() + 7 * 86400000))
  const subjects = accuracyBySubject(rounds, sets, child.id)
  const { strong, needsWork } = setStrength(rounds, sets, child.id)
  const missed = mostMissed(rounds, sets, child.id, 5)
  const flowers = crownFlowers(child.roundsFinished)
  const pastWeeks = [0, 1, 2, 3].map((i) => new Date(week.getTime() - i * 7 * 86400000)).filter((w) => roundsInRange(rounds, child.id, w, new Date(w.getTime() + 7 * 86400000)).length)

  return (
    <div className="page">
      <header className="page__head"><h1>Progress</h1></header>
      {children.length > 1 && (
        <div className="fchips" role="tablist">
          {children.map((c) => (
            <button key={c.id} role="tab" aria-selected={c.id === child.id} className={`fchip ${c.id === child.id ? 'on' : ''}`} onClick={() => setParams({ child: c.id }, { replace: true })}>
              <ChildAvatar child={c} size={26} /> {c.nickname}
            </button>
          ))}
        </div>
      )}

      {mine.length === 0 ? (
        <Empty title={`Nothing here yet for ${child.nickname}`} help="Play a quiz to see progress here." action={<Button size="grownup" onClick={() => nav('/library')}>Pick a quiz</Button>} />
      ) : (
        <div className="cols">
          <div className="col">
            <section className="card">
              <div className="card__head"><h3>This week</h3><Link className="link-btn" to={`/progress/${child.id}/week/${isoDay(week)}`}>Weekly report</Link></div>
              <div className="stats">
                <div className="gstat"><b>{new Set(thisWeek.map((r) => r.setId)).size}</b><small>sets</small></div>
                <div className="gstat"><b>{thisWeek.length}</b><small>rounds</small></div>
                <div className="gstat"><b>{child.streakDays}</b><small>day streak</small></div>
              </div>
              <WeekDots days={playedDays(rounds, child.id, week)} />
            </section>

            <section className="card">
              <div className="card__head"><h3>Accuracy by subject</h3></div>
              {subjects.map((s) => (
                <div key={s.subject} className="subj">
                  <span>{subjectName[s.subject]}</span>
                  <Bar value={s.accuracy} tone={s.accuracy >= 0.85 ? 'green' : s.accuracy >= 0.7 ? 'sun' : 'coral'} />
                  <span>{Math.round(s.accuracy * 100)}%</span>
                </div>
              ))}
            </section>

            <section className="card">
              <div className="card__head"><h3>Topics</h3></div>
              <span className="t-label">Strong</span>
              <div className="topic-chips">
                {strong.flatMap((s) => s.set.topics).map((t) => <span key={t} className="tchip tchip--good">{t}</span>)}
                {!strong.length && <span className="t-small t-muted">Nothing above 85% yet.</span>}
              </div>
              <span className="t-label">Needs work</span>
              <div className="topic-chips">
                {needsWork.flatMap((s) => s.set.topics).map((t) => <span key={t} className="tchip tchip--work">{t}</span>)}
                {!needsWork.length && <span className="t-small t-muted">Nothing below 70%. Nice.</span>}
              </div>
            </section>

            {missed.length > 0 && (
              <section className="card">
                <div className="card__head"><h3>Most-missed tasks</h3></div>
                <div className="list">
                  {missed.map((m) => (
                    <div key={`${m.set.id}/${m.task.id}`} className="tricky">
                      <b>{taskText(m.task)}</b>
                      <span className="ans">✓ {correctAnswerText(m.task)}</span>
                      <small>Missed {m.misses} of {m.attempts} · {m.set.title}</small>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="col">
            <section className="card crown-card">
              <Kitsi pose="happy" size={84} hue={avatarVariants[child.avatar % avatarVariants.length].hue} crown={{ flowers, style: crownStyleFor(child.roundsFinished) }} />
              <div>
                <b>{flowers} of 7 flowers</b>
                <small>{7 - flowers} more finished {7 - flowers === 1 ? 'round blooms' : 'rounds bloom'} a new crown. {child.crownStylesEarned.length} crowns kept.</small>
              </div>
            </section>

            {needsWork.length > 0 && (
              <section className="card">
                <div className="card__head"><h3>Pages to revisit</h3></div>
                <div className="revisit">
                  {needsWork.map(({ set }) => (
                    <Link key={set.id} to={`/sets/${set.id}`}><SetCover set={set} size="md" /></Link>
                  ))}
                </div>
              </section>
            )}

            <section className="card">
              <div className="card__head"><h3>Weekly reports</h3></div>
              <div className="list weeks">
                {pastWeeks.map((w) => (
                  <Link key={w.toISOString()} to={`/progress/${child.id}/week/${isoDay(w)}`}>
                    <span>{fmtDate(w)} to {fmtDate(new Date(w.getTime() + 6 * 86400000))}</span>
                    <small>{w.getTime() === week.getTime() ? 'so far' : 'open'}</small>
                  </Link>
                ))}
              </div>
            </section>
          </aside>
        </div>
      )}
    </div>
  )
}
