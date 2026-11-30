import { Icon } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { Button, StarRow } from '../../components/ui'
import type { CrownStyle, Subject } from '../../domain/types'
import type { RoundSummary } from '../../quiz/round'

interface Props {
  title: string
  subject: Subject
  summary: RoundSummary
  streakDays: number
  crown: { flowers: number; style: CrownStyle }
  onPractice?: () => void
  onDone: () => void
}

const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

/** D8: stars from accuracy only, warm copy for low scores, practise mistakes. */
export function RoundComplete({ title, subject, summary, streakDays, crown, onPractice, onDone }: Props) {
  const { perfect, stars, correct, total, mistakes } = summary
  const low = stars === 1
  const headline = perfect ? 'Perfect!' : 'Round complete!'
  const sub = low ? `You practised ${total} tasks. Let's try the tricky ones again.` : `${title} · ${total} tasks`
  const today = (new Date().getDay() + 6) % 7 // Monday = 0
  const mm = Math.floor(summary.seconds / 60)
  const ss = String(summary.seconds % 60).padStart(2, '0')

  return (
    <div className="complete">
      {!low && <Confetti />}
      <StarRow stars={stars} />
      <h2 className="t-display">{headline}</h2>
      <p className="complete__sub">{sub}</p>
      <Kitsi pose="celebrating" size={170} subject={perfect ? 'rainbow' : subject} crown={crown} />
      <div className="stat-tiles">
        <Stat tone="green" label="Correct" value={`${correct}/${total}`} />
        <Stat tone="sun" label="Streak" value={<><Icon name="flame" size={18} />{streakDays} days</>} />
        <Stat tone="sky" label="Time" value={`${mm}:${ss}`} />
      </div>
      <div className="week-card">
        <b>This week</b>
        <div className="week">
          {days.map((d, i) => {
            const on = i <= today && i > today - streakDays
            const freeze = i === today - 2 && streakDays > 3
            return (
              <i key={i} className={freeze ? 'freeze' : on ? 'on' : ''} title={freeze ? 'Streak freeze' : undefined}>
                {freeze ? <Icon name="snowflake" size={12} /> : d}
              </i>
            )
          })}
        </div>
      </div>
      <div className="complete__actions">
        {mistakes.length > 0 && onPractice && (
          <Button block onClick={onPractice}>
            Practise my {mistakes.length} {mistakes.length === 1 ? 'mistake' : 'mistakes'}
          </Button>
        )}
        <Button block variant="ghost" onClick={onDone}>Done</Button>
      </div>
    </div>
  )
}

function Stat({ tone, label, value }: { tone: 'green' | 'sun' | 'sky'; label: string; value: React.ReactNode }) {
  return (
    <div className={`stat stat--${tone}`}>
      <div className="stat__t">{label}</div>
      <div className="stat__v">{value}</div>
    </div>
  )
}

function Confetti() {
  const colours = ['#7C4DFF', '#2DBE60', '#FF5A5F', '#FFC531', '#3BA9FF']
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            background: colours[i % colours.length],
            animationDelay: `${(i % 7) * 60}ms`,
            transform: `rotate(${i * 47}deg)`,
          }}
        />
      ))}
    </div>
  )
}
