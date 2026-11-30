import kitsiNeutral from '../assets/mascots/kitsi-neutral.svg'
import kitsiHappy from '../assets/mascots/kitsi-happy.svg'
import kitsiOops from '../assets/mascots/kitsi-oops.svg'
import kitsiSnap from '../assets/mascots/kitsi-snap.svg'
import mirabel from '../assets/mascots/mirabel-happy.svg'
import tilda from '../assets/mascots/tilda-happy.svg'
import shelby from '../assets/mascots/shelby-happy.svg'
import percy from '../assets/mascots/percy-happy.svg'
import type { CrownStyle, Subject } from '../domain/types'
import { Crown } from './Crown'
import { subjectHue } from './mascotArt'

/** Poses with art today. Missing ones render a labelled placeholder until the art exists. */
const kitsiArt = { neutral: kitsiNeutral, happy: kitsiHappy, oops: kitsiOops, snap: kitsiSnap } as const
export type KitsiPose =
  | keyof typeof kitsiArt
  | 'hello'
  | 'reading'
  | 'celebrating'
  | 'sleepy'
  | 'pointing'
  | 'guard'

interface KitsiProps {
  pose?: KitsiPose
  size?: number
  subject?: Subject | 'rainbow'
  /** Extra hue shift, used for child avatar colours. */
  hue?: number
  /** Flower crown worn in kid mode. */
  crown?: { flowers: number; style: CrownStyle; growLast?: boolean; glow?: boolean }
  /** Show poses without art as labelled grey placeholders (design page). */
  showMissing?: boolean
  className?: string
}

const stand_in = { hello: 'happy', celebrating: 'happy', reading: 'snap', sleepy: 'neutral', pointing: 'neutral', guard: 'neutral' } as const

export function Kitsi({ pose = 'neutral', size = 92, subject = 'other', hue, crown, showMissing, className = '' }: KitsiProps) {
  const missing = !(pose in kitsiArt)
  // Poses without art yet borrow the closest existing pose. The design page shows them as labelled placeholders.
  const art = missing ? kitsiArt[stand_in[pose as keyof typeof stand_in]] : kitsiArt[pose as keyof typeof kitsiArt]
  if (missing && showMissing) {
    return (
      <span className={`kitsi-placeholder ${className}`} style={{ width: size, height: size }} title={`Kitsi ${pose}: art needed`}>
        <img src={art} alt="" width={size} height={size} />
        <em>{pose}</em>
      </span>
    )
  }
  const rainbow = subject === 'rainbow'
  const deg = hue ?? subjectHue[subject]
  const img = (
    <img
      src={art}
      alt=""
      width={size}
      height={size}
      className={`kitsi ${rainbow ? 'kitsi--rainbow' : ''} ${crown ? '' : className}`}
      style={rainbow || !deg ? undefined : { filter: `hue-rotate(${deg}deg)` }}
    />
  )
  if (!crown) return img
  return (
    <span className={`kitsi-wrap ${className}`} style={{ width: size, height: size }}>
      {img}
      <Crown {...crown} />
    </span>
  )
}

const teamMascots = { mirabel, tilda, shelby, percy } as const
export type TeamMascot = keyof typeof teamMascots

export function TeamMascotImg({ name, size = 128 }: { name: TeamMascot; size?: number }) {
  return <img src={teamMascots[name]} alt="" width={size} height={size} />
}
