import type { CrownStyle } from '../domain/types'

/**
 * Placeholder flower crown drawn as simple shapes on Kitsi's 240x240 art grid.
 * Real crown art per style comes later; positions follow the head outline.
 */
const palette: Record<CrownStyle, { petal: string; centre: string; leaf: string }> = {
  daisy: { petal: '#FFFFFF', centre: '#FFC531', leaf: '#2FA06E' },
  sunflower: { petal: '#FFC531', centre: '#8A5A2B', leaf: '#2FA06E' },
  cherryBlossom: { petal: '#FFB3C7', centre: '#FF5A8A', leaf: '#6CBF6A' },
  rainbow: { petal: '#7C4DFF', centre: '#FFC531', leaf: '#2FA06E' },
}
const rainbowPetals = ['#FF5A5F', '#FF9F1C', '#FFC531', '#2DBE60', '#3BA9FF', '#7C4DFF', '#E15BFF']

// Seven spots in an arc above the eyes (left to right), tilted to follow the arc.
const spots = [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const t = (i - 3) / 3 // -1..1
  return { x: 120 + t * 50, y: 84 + 16 * t * t, rot: t * 28 }
})
// Grow order: middle first, then outwards, so a small crown still looks centred.
const order = [3, 2, 4, 1, 5, 0, 6]

interface CrownProps {
  flowers: number
  style: CrownStyle
  /** Animate the newest flower (bud → bloom). */
  growLast?: boolean
  glow?: boolean
}

export function Crown({ flowers, style, growLast, glow }: CrownProps) {
  const p = palette[style]
  const shown = order.slice(0, Math.max(0, Math.min(7, flowers)))
  return (
    <svg className={`crown ${glow ? 'crown--glow' : ''}`} viewBox="0 0 240 240" aria-hidden="true">
      {flowers > 0 && (
        <path d="M64 106 Q120 70 176 106" stroke={p.leaf} strokeWidth="5" fill="none" strokeLinecap="round" opacity=".9" />
      )}
      {shown.map((spot, i) => {
        const s = spots[spot]
        const petal = style === 'rainbow' ? rainbowPetals[spot] : p.petal
        const isNew = growLast && i === shown.length - 1
        return (
          <g key={spot} transform={`translate(${s.x} ${s.y}) rotate(${s.rot})`}>
            <g className={isNew ? 'crown__new' : undefined}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-9" rx="7.5" ry="10" fill={petal} stroke="#00000018" strokeWidth="1" transform={`rotate(${a})`} />
              ))}
              <circle r="6.5" fill={p.centre} />
            </g>
          </g>
        )
      })}
    </svg>
  )
}
