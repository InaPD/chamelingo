import { useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import type { TaskType } from '../../domain/types'

/** Focused-flow top bar: back, title, "Step x of 3". */
export function FlowTopBar({ title, step, back, right }: { title: ReactNode; step?: number; back?: string | (() => void); right?: ReactNode }) {
  const nav = useNavigate()
  const onBack = () => (typeof back === 'function' ? back() : back ? nav(back) : nav(-1))
  return (
    <header className="ftop">
      <button className="ftop__back" aria-label="Back" onClick={onBack}>
        <Icon name="back" size={24} />
      </button>
      <h1 className="ftop__title">{title}</h1>
      {right ?? (step ? <span className="ftop__step">Step {step} of 3</span> : null)}
    </header>
  )
}

/** Bottom sheet on phones, centred dialog on desktop. */
export function Sheet({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="gsheet" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="gsheet__panel" onClick={(e) => e.stopPropagation()}>
        <div className="gsheet__head">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={onClose}>
            <Icon name="x" size={22} />
          </button>
        </div>
        <div className="gsheet__body">{children}</div>
        {footer && <div className="gsheet__foot">{footer}</div>}
      </div>
    </div>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const taskTypeInfo: Record<TaskType, { name: string; hint: string; colour: string; tint: string; glyph: string }> = {
  multipleChoice: { name: 'Multiple choice', hint: 'Pick the right answer from 3 or 4', colour: 'var(--grape)', tint: 'var(--grape-l)', glyph: 'ABC' },
  trueFalse: { name: 'True or false', hint: 'Is the sentence right?', colour: 'var(--sky-d)', tint: 'var(--sky-l)', glyph: '✓✗' },
  matchPairs: { name: 'Match the pairs', hint: 'Words and what they mean', colour: 'var(--green-d)', tint: 'var(--green-l)', glyph: '⇄' },
  fillBlank: { name: 'Fill in the blanks', hint: 'Find the missing word', colour: '#C05A00', tint: 'var(--sun-l)', glyph: '_ _' },
}

export function TypeIcon({ type, size = 40 }: { type: TaskType; size?: number }) {
  const t = taskTypeInfo[type]
  return (
    <span className="type-icon" style={{ width: size, height: size, background: t.tint, color: t.colour }}>
      {t.glyph}
    </span>
  )
}
