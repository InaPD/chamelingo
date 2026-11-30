import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { avatarVariants } from '../../components/mascotArt'
import { Button, Segmented } from '../../components/ui'
import { correctAnswerText, fmtDate, weeklyReport, weekStart, type MissedTask } from '../../data/progress'
import { store, useStoreVersion } from '../../data/store'
import { Empty, SetCover, WeekDots } from './parts'

/** E3: weekly note on what the child mastered and keeps missing. In-app and 600 px email versions. */
export function WeeklyReport() {
  useStoreVersion()
  const { childId = '', date = '' } = useParams()
  const nav = useNavigate()
  const [view, setView] = useState<'app' | 'email'>('app')
  const [copied, setCopied] = useState(false)
  const child = store.getChild(childId)
  const from = weekStart(date ? new Date(`${date}T12:00:00`) : new Date())

  if (!child) {
    return <div className="page"><Empty pose="neutral" title="Report not found" action={<Button size="grownup" onClick={() => nav('/progress')}>Back to progress</Button>} /></div>
  }

  const r = weeklyReport(child, store.listRounds(), store.listSets(), from)
  const range = `${fmtDate(r.from)} to ${fmtDate(new Date(r.to.getTime() - 86400000))}`
  const email = view === 'email'
  const bySet = new Map<string, MissedTask[]>()
  r.keepPractising.forEach((m) => bySet.set(m.set.id, [...(bySet.get(m.set.id) ?? []), m]))
  const hue = avatarVariants[child.avatar % avatarVariants.length].hue

  const share = async () => {
    const text = `${child.nickname}'s week (${range}): ${r.rounds.length} rounds, ${r.tasks} tasks, ${Math.round(r.accuracy * 100)}% right. ${r.kitsiNote}`
    try {
      if (navigator.share) await navigator.share({ title: `${child.nickname}'s week`, text })
      else {
        await navigator.clipboard.writeText(text)
        setCopied(true)
      }
    } catch {
      /* cancelled */
    }
  }

  const practise = (ms: MissedTask[]) => nav(`/create/ready/${ms[0].set.id}?practice=${ms.map((m) => m.task.id).join(',')}&child=${child.id}`)

  return (
    <div className="page">
      <header className="page__head">
        <button className="page__back" aria-label="Back" onClick={() => nav(`/progress?child=${child.id}`)}><Icon name="back" size={24} /></button>
        <h1>Weekly report</h1>
      </header>
      <div className="report-tools">
        <Segmented options={[{ value: 'app', label: 'In app' }, { value: 'email', label: 'Email preview' }]} value={view} onChange={setView} />
        <span className="grow" />
        <Button size="compact" variant="ghost" icon="share" onClick={share}>{copied ? 'Copied' : 'Share'}</Button>
        <Button size="compact" variant="ghost" icon="print" onClick={() => window.print()}>Print</Button>
      </div>

      <article className={`report ${email ? 'report--email' : ''}`}>
        <div className="report__top">
          <Kitsi pose="happy" size={72} hue={hue} />
          <div>
            <small>{range}{email ? ' · Camelingo' : ''}</small>
            <h2>
              {r.rounds.length
                ? `This week ${child.nickname} practised ${r.sets.length} ${r.sets.length === 1 ? 'set' : 'sets'} (${r.tasks} tasks)`
                : `${child.nickname} didn't play this week`}
            </h2>
          </div>
        </div>

        {r.rounds.length > 0 && (
          <div className="report__sec">
            <WeekDots days={r.days} />
            <span className="t-small t-muted">{Math.round(r.accuracy * 100)}% right on first try · {r.rounds.length} {r.rounds.length === 1 ? "round" : "rounds"}</span>
          </div>
        )}

        <div className="report__cols">
          <section className="report__sec">
            <h3>Mastered</h3>
            <div className="topic-chips">
              {r.mastered.map((t) => <span key={t} className="tchip tchip--good">{t}</span>)}
              {!r.mastered.length && <span className="t-small t-muted">Nothing fully mastered yet this week.</span>}
            </div>
          </section>
          <section className="report__sec">
            <h3>Keep practising</h3>
            {[...bySet.values()].map((ms) => (
              <div key={ms[0].set.id} className="kp">
                <div>
                  <small>{ms[0].set.title}</small>
                  {ms.map((m) => <b key={m.task.id}>{m.task.type === 'fillBlank' ? m.task.sentence : m.task.prompt} <span className="right">✓ {correctAnswerText(m.task)}</span></b>)}
                </div>
                {email ? (
                  <Link className="link-btn" to={`/create/ready/${ms[0].set.id}?practice=${ms.map((m) => m.task.id).join(',')}&child=${child.id}`}>Practise</Link>
                ) : (
                  <Button size="compact" onClick={() => practise(ms)}>Make practice round</Button>
                )}
              </div>
            ))}
            {!bySet.size && <span className="t-small t-muted">No repeat mistakes this week.</span>}
          </section>
        </div>

        {r.revisit.length > 0 && (
          <section className="report__sec">
            <h3>Pages to revisit</h3>
            <div className="revisit">
              {r.revisit.map((s) => <Link key={s.id} to={`/sets/${s.id}`}><SetCover set={s} size="md" /></Link>)}
            </div>
          </section>
        )}

        <section className="report__sec">
          <h3>Kitsi's note for {child.nickname}</h3>
          <div className="note">
            <Kitsi pose="hello" size={56} hue={hue} />
            <span>“{r.kitsiNote}”</span>
          </div>
        </section>
        {email && <div className="report__foot">You get this every Sunday. Change it in Settings · Unsubscribe</div>}
      </article>
    </div>
  )
}
