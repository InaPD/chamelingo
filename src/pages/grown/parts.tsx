import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { avatarVariants } from '../../components/mascotArt'
import { Button, Chip } from '../../components/ui'
import type { ChildProfile, QuizSet, Subject } from '../../domain/types'

// eslint-disable-next-line react-refresh/only-export-components
export const subjectName: Record<Subject, string> = { science: 'Science', maths: 'Maths', language: 'Language', history: 'History', other: 'Other' }
const subjectColours: Record<Subject, [string, string]> = {
  science: ['var(--sky)', 'var(--sky-d)'],
  maths: ['var(--grape)', 'var(--grape-d)'],
  language: ['var(--coral)', 'var(--coral-d)'],
  history: ['var(--sun)', 'var(--sun-d)'],
  other: ['var(--green)', 'var(--green-d)'],
}
const subjectGlyph: Record<Subject, string> = { science: '🔬', maths: '½', language: 'Aa', history: '🏛', other: '★' }

/** Generated cover (page photos are deleted after 24 h): subject colour + icon + title. */
export function SetCover({ set, size = 'md' }: { set: QuizSet; size?: 'sm' | 'md' | 'lg' }) {
  const [c, d] = subjectColours[set.subject]
  return (
    <div className={`cover cover--${size}`} style={{ background: c, boxShadow: `inset 0 -5px 0 ${d}` }} aria-hidden="true">
      <span className="cover__glyph">{subjectGlyph[set.subject]}</span>
      {size !== 'sm' && <span className="cover__title">{set.title}</span>}
    </div>
  )
}

export function ChildAvatar({ child, size = 40 }: { child: ChildProfile; size?: number }) {
  const v = avatarVariants[child.avatar % avatarVariants.length]
  return (
    <span className="child-av" style={{ width: size, height: size, boxShadow: `0 0 0 3px ${v.ring}`, background: `color-mix(in srgb, ${v.ring} 14%, white)` }}>
      <Kitsi pose="happy" size={size * 1.15} hue={v.hue} />
    </span>
  )
}

export function SubjectChips({ set }: { set: QuizSet }) {
  return (
    <div className="chips">
      <Chip>{subjectName[set.subject]}</Chip>
      {set.grade && <Chip tone="grade">{set.grade}</Chip>}
      {set.topics.slice(0, 2).map((t) => <Chip key={t} tone="topic">{t}</Chip>)}
    </div>
  )
}

/** Small overflow (⋯) menu. */
export function Menu({ items }: { items: { label: string; onClick: () => void; danger?: boolean; disabled?: boolean }[] }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open])
  return (
    <div className="menu" ref={ref}>
      <button className="menu__btn" aria-label="More" aria-expanded={open} onClick={(e) => { e.stopPropagation(); setOpen(!open) }}>⋯</button>
      {open && (
        <div className="menu__list" role="menu">
          {items.map((it) => (
            <button key={it.label} role="menuitem" disabled={it.disabled} className={it.danger ? 'danger' : ''} onClick={(e) => { e.stopPropagation(); setOpen(false); it.onClick() }}>
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function ConfirmDialog({ title, body, confirm, onConfirm, onCancel }: { title: string; body: ReactNode; confirm: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="gsheet" role="alertdialog" aria-modal="true" aria-label={title} onClick={onCancel}>
      <div className="gsheet__panel confirm" onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        <p className="t-body t-muted">{body}</p>
        <div className="row-gap">
          <Button size="grownup" variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button size="grownup" variant="coral" onClick={onConfirm}>{confirm}</Button>
        </div>
      </div>
    </div>
  )
}

/** Simple horizontal bar (no charts library). */
export function Bar({ value, tone = 'green' }: { value: number; tone?: 'green' | 'sun' | 'coral' | 'grape' }) {
  return (
    <span className="bar">
      <i className={`bar--${tone}`} style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} />
    </span>
  )
}

export function WeekDots({ days }: { days: boolean[] }) {
  return (
    <div className="week">
      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <i key={i} className={days[i] ? 'on' : ''}>{d}</i>)}
    </div>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(t)
  }, [toast])
  return [toast, setToast] as const
}

export function Empty({ title, help, action, pose = 'sleepy' }: { title: string; help?: string; action?: ReactNode; pose?: 'sleepy' | 'pointing' | 'neutral' }) {
  return (
    <div className="empty">
      <Kitsi pose={pose} size={96} />
      <h3 className="t-title">{title}</h3>
      {help && <p className="t-body t-muted">{help}</p>}
      {action}
    </div>
  )
}

export { Icon }
