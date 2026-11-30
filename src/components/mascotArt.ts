import type { Subject } from '../domain/types'

/**
 * Temporary colour shift per subject. The SVG art is teal-green-yellow; a hue rotation
 * gets close until per-subject art exists. Rainbow = perfect round.
 */
export const subjectHue: Record<Subject | 'rainbow', number> = {
  other: 0,
  science: 40,
  maths: 110,
  language: 175,
  history: -100,
  rainbow: 0,
}

/** 10 avatar colours for child profiles (hue shift on Kitsi + ring colour). */
export const avatarVariants = [
  { hue: 0, ring: '#2DBE60' },
  { hue: 40, ring: '#3BA9FF' },
  { hue: 110, ring: '#7C4DFF' },
  { hue: 175, ring: '#FF5A5F' },
  { hue: -100, ring: '#FFC531' },
  { hue: 70, ring: '#1E86D9' },
  { hue: 145, ring: '#E15BFF' },
  { hue: -40, ring: '#9BCB3B' },
  { hue: 200, ring: '#FF8A3D' },
  { hue: 20, ring: '#17A2A2' },
] as const
