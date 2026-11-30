import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Kitsi } from '../../components/Mascot'
import { avatarVariants } from '../../components/mascotArt'
import { SpeechBubble } from '../../components/ui'
import { store } from '../../data/store'
import { speak } from '../../quiz/sounds'
import '../kid.css'

/** D1: big avatar buttons; skipped when there is only one profile. */
export function WhosPlaying() {
  const nav = useNavigate()
  const children = store.listChildren()

  useEffect(() => {
    if (children.length === 1) nav(`/play/${children[0].id}`, { replace: true })
  }, [children, nav])

  return (
    <div className="kid-page">
      <div className="kid-stage who">
        <SpeechBubble big onSpeak={() => speak(`Who's playing? ${children.map((c) => c.nickname).join(', ')}`)}>
          Who's playing?
        </SpeechBubble>
        <div className={`who__grid who__grid--${children.length > 4 ? 'many' : 'few'}`}>
          {children.map((c) => {
            const v = avatarVariants[c.avatar % avatarVariants.length]
            return (
              <button key={c.id} className="who__kid" onClick={() => nav(`/play/${c.id}`)} style={{ '--ring': v.ring } as React.CSSProperties}>
                <span className="who__avatar">
                  <Kitsi pose="happy" size={96} hue={v.hue} />
                </span>
                <b>{c.nickname}</b>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
