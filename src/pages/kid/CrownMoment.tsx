import { Kitsi } from '../../components/Mascot'
import { Button } from '../../components/ui'
import type { CrownStyle, Subject } from '../../domain/types'

const styleName: Record<CrownStyle, string> = {
  daisy: 'daisy crown',
  sunflower: 'sunflower crown',
  cherryBlossom: 'cherry blossom crown',
  rainbow: 'rainbow crown',
}

interface Props {
  /** Flowers after this round, 1 to 7. */
  flowers: number
  style: CrownStyle
  subject: Subject
  onDone: () => void
}

/** D9: one flower per finished round; 7 flowers bloom into a kept crown. */
export function CrownMoment({ flowers, style, subject, onDone }: Props) {
  const full = flowers >= 7
  return (
    <div className="kid-center crown-moment">
      <h2 className="t-title-xl">{full ? "Kitsi's crown bloomed!" : 'A new flower for Kitsi!'}</h2>
      <Kitsi pose={full ? 'celebrating' : 'happy'} size={190} subject={subject} crown={{ flowers, style, growLast: !full, glow: full }} />
      {full ? (
        <p className="t-body">You earned the {styleName[style]}. Kitsi keeps it forever.</p>
      ) : (
        <>
          <div className="crown-dots" aria-label={`${flowers} of 7 flowers`}>
            {Array.from({ length: 7 }, (_, i) => <i key={i} className={i < flowers ? 'on' : ''} />)}
          </div>
          <p className="t-body t-muted">{flowers} of 7 flowers</p>
        </>
      )}
      <div className="kid-center__foot">
        <Button variant={full ? 'grape' : 'green'} block onClick={onDone} autoFocus>{full ? 'Yay' : 'Continue'}</Button>
      </div>
    </div>
  )
}
