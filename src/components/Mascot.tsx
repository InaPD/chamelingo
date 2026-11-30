import kitsiNeutral from '../assets/mascots/kitsi-neutral.svg'
import kitsiHappy from '../assets/mascots/kitsi-happy.svg'
import kitsiOops from '../assets/mascots/kitsi-oops.svg'
import kitsiSnap from '../assets/mascots/kitsi-snap.svg'
import mirabel from '../assets/mascots/mirabel-happy.svg'
import tilda from '../assets/mascots/tilda-happy.svg'
import shelby from '../assets/mascots/shelby-happy.svg'
import percy from '../assets/mascots/percy-happy.svg'
import type { Subject } from '../domain/types'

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

/**
 * Temporary colour shift per subject. The SVG art is teal-green-yellow; a hue rotation
 * gets close until per-subject art exists. Rainbow = perfect round.
 */
const subjectHue: Record<Subject | 'rainbow', number> = {
  other: 0,
  science: 40,
  maths: 110,
  language: 175,
  history: -100,
  rainbow: 0,
}

interface KitsiProps {
  pose?: KitsiPose
  size?: number
  subject?: Subject | 'rainbow'
  className?: string
}

export function Kitsi({ pose = 'neutral', size = 92, subject = 'other', className = '' }: KitsiProps) {
  const art = pose in kitsiArt ? kitsiArt[pose as keyof typeof kitsiArt] : null
  if (!art) {
    const fallback = pose === 'celebrating' || pose === 'hello' ? kitsiHappy : kitsiNeutral
    return (
      <span className={`kitsi-placeholder ${className}`} style={{ width: size, height: size }} title={`Kitsi ${pose}: art needed`}>
        <img src={fallback} alt="" width={size} height={size} />
        <em>{pose}</em>
      </span>
    )
  }
  const rainbow = subject === 'rainbow'
  return (
    <img
      src={art}
      alt=""
      width={size}
      height={size}
      className={`kitsi ${rainbow ? 'kitsi--rainbow' : ''} ${className}`}
      style={rainbow ? undefined : { filter: subjectHue[subject] ? `hue-rotate(${subjectHue[subject]}deg)` : undefined }}
    />
  )
}

export const teamMascots = { mirabel, tilda, shelby, percy } as const
export type TeamMascot = keyof typeof teamMascots

export function TeamMascotImg({ name, size = 128 }: { name: TeamMascot; size?: number }) {
  return <img src={teamMascots[name]} alt="" width={size} height={size} />
}
