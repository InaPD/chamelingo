import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { avatarVariants } from '../../components/mascotArt'
import { Button } from '../../components/ui'
import { store } from '../../data/store'
import { isMuted, setMuted } from '../../quiz/sounds'

/** C11: the hand-over. Picks who plays (D1 merged here) and switches into kid mode. */
export function Ready() {
  const nav = useNavigate()
  const { setId = '' } = useParams()
  const [params] = useSearchParams()
  const practice = params.get('practice')
  const set = store.getSet(setId)
  const children = store.listChildren()
  const [childId, setChildId] = useState(params.get('child') ?? children[0]?.id)
  const [sound, setSound] = useState(!isMuted())

  if (!set) {
    nav('/', { replace: true })
    return null
  }
  const count = practice ? practice.split(',').length : set.tasks.length
  const minutes = Math.max(1, Math.round(count * 0.6))

  const start = async () => {
    setMuted(!sound)
    // Web can't truly lock the device; full screen hides the browser UI where supported (not on iPhone Safari).
    try {
      await document.documentElement.requestFullscreen?.()
    } catch {
      /* not supported */
    }
    nav(`/play/${childId}?set=${set.id}${practice ? `&practice=${practice}` : ''}`)
  }

  return (
    <div className="ready">
      <button className="icon-btn icon-btn--dark ready__back" aria-label="Back to review" onClick={() => nav(-1)}>
        <Icon name="back" />
      </button>
      <Kitsi pose="hello" size={160} subject={set.subject} />
      <h1>{set.title}</h1>
      <p>{practice ? `Practice round · ${count} tasks` : `${count} tasks`} · about {minutes} minutes</p>
      {children.length > 1 && (
        <div className="ready__who">
          <span>Who's playing?</span>
          <div className="ready__kids">
            {children.map((c) => {
              const v = avatarVariants[c.avatar % avatarVariants.length]
              return (
                <button key={c.id} className={c.id === childId ? 'on' : ''} onClick={() => setChildId(c.id)} aria-pressed={c.id === childId}>
                  <Kitsi pose="happy" size={56} hue={v.hue} />
                  {c.nickname}
                </button>
              )
            })}
          </div>
        </div>
      )}
      <label className="ready__toggle">
        <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />
        <span>Sounds</span>
      </label>
      <div className="ready__go">
        <Button variant="green" block onClick={start}>Start kid mode</Button>
        <small>To leave, you'll need your PIN.</small>
      </div>
    </div>
  )
}
