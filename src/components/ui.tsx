import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import { Kitsi, type KitsiPose } from './Mascot'

/* ---------- Chunky button ---------- */
export type ButtonVariant = 'grape' | 'green' | 'coral' | 'ghost' | 'off'
export type ButtonSize = 'kid' | 'grownup' | 'compact'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: IconName
  block?: boolean
}

export function Button({ variant = 'grape', size = 'kid', icon, block, className = '', children, disabled, ...rest }: ButtonProps) {
  const v = disabled ? 'off' : variant
  return (
    <button
      className={`btn btn--${v} btn--${size} ${block ? 'btn--block' : ''} ${className}`}
      disabled={disabled || variant === 'off'}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'compact' ? 18 : 22} />}
      {children}
    </button>
  )
}

/* ---------- Icon button ---------- */
export function IconButton({ icon, label, dark, onClick }: { icon: IconName; label: string; dark?: boolean; onClick?: () => void }) {
  return (
    <button className={`icon-btn ${dark ? 'icon-btn--dark' : ''}`} aria-label={label} onClick={onClick}>
      <Icon name={icon} />
    </button>
  )
}

/* ---------- Option tile (multiple choice, true/false) ---------- */
export type OptionState = 'default' | 'selected' | 'correct' | 'wrong' | 'revealed' | 'disabled'

interface OptionTileProps {
  label: ReactNode
  keyBadge?: string
  state?: OptionState
  onClick?: () => void
  className?: string
}

export function OptionTile({ label, keyBadge, state = 'default', onClick, className = '' }: OptionTileProps) {
  const icon = state === 'correct' ? 'check' : state === 'wrong' ? 'x' : null
  return (
    <button
      className={`opt opt--${state} ${className}`}
      onClick={onClick}
      disabled={state === 'disabled'}
      aria-pressed={state === 'selected'}
    >
      {keyBadge && <span className="opt__key">{keyBadge}</span>}
      <span className="opt__label">{label}</span>
      {icon && (
        <span className="opt__mark">
          <Icon name={icon} size={20} />
        </span>
      )}
    </button>
  )
}

/* ---------- Match tile ---------- */
export type MatchState = 'idle' | 'picked' | 'matched' | 'mismatch'
export function MatchTile({ label, state = 'idle', onClick }: { label: string; state?: MatchState; onClick?: () => void }) {
  return (
    <button className={`mt mt--${state}`} onClick={onClick} disabled={state === 'matched'}>
      {label}
    </button>
  )
}

/* ---------- Word chip + blank slot ---------- */
export function WordChip({ word, used, onClick }: { word: string; used?: boolean; onClick?: () => void }) {
  return (
    <button className={`wd ${used ? 'wd--used' : ''}`} onClick={onClick} disabled={used} aria-hidden={used}>
      {word}
    </button>
  )
}

export type BlankState = 'empty' | 'filled' | 'wrong' | 'correct'
export function BlankSlot({ value, state = value ? 'filled' : 'empty', onClick }: { value?: string; state?: BlankState; onClick?: () => void }) {
  return (
    <button className={`blank blank--${state}`} onClick={onClick} aria-label={value ? `Blank: ${value}` : 'Empty blank'}>
      {value ?? ' '}
    </button>
  )
}

/* ---------- Progress, pills, chips ---------- */
export function ProgressBar({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(1, value)) * 100
  return (
    <div className="prog" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
      <i style={{ width: `${pct}%` }} />
    </div>
  )
}

export function StreakPill({ days }: { days: number }) {
  return (
    <span className="streak" aria-label={`${days} day streak`}>
      <Icon name="flame" size={22} />
      {days}
    </span>
  )
}

export function XpPill({ xp }: { xp: number }) {
  return <span className="xp">+{xp} XP</span>
}

export type ChipTone = 'subject' | 'grade' | 'topic' | 'suggested'
export function Chip({ tone = 'subject', children }: { tone?: ChipTone; children: ReactNode }) {
  return <span className={`chip chip--${tone}`}>{children}</span>
}

/* ---------- Star row ---------- */
export function StarRow({ stars, size = 44 }: { stars: 0 | 1 | 2 | 3; size?: number }) {
  return (
    <div className="stars" aria-label={`${stars} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={`star ${i < stars ? 'star--on' : ''}`} style={{ animationDelay: `${i * 200}ms` }}>
          <Icon name="star" size={size} />
        </span>
      ))}
    </div>
  )
}

/* ---------- Speech bubble ---------- */
export function SpeechBubble({ children, onSpeak, big }: { children: ReactNode; onSpeak?: () => void; big?: boolean }) {
  return (
    <div className={`bubble ${big ? 'bubble--big' : ''}`}>
      {onSpeak && (
        <button className="speak" onClick={onSpeak} aria-label="Read aloud">
          <Icon name="speaker" size={20} />
        </button>
      )}
      {children}
    </div>
  )
}

/** Kitsi + question bubble, the standard quiz header (mockup 3). */
export function KitsiAsks({ children, pose = 'neutral', onSpeak }: { children: ReactNode; pose?: KitsiPose; onSpeak?: () => void }) {
  return (
    <div className="ask">
      <Kitsi pose={pose} size={92} />
      <SpeechBubble onSpeak={onSpeak}>{children}</SpeechBubble>
    </div>
  )
}

/* ---------- Stepper ---------- */
export function Stepper({ value, min = 0, max = 10, onChange }: { value: number; min?: number; max?: number; onChange: (v: number) => void }) {
  return (
    <div className="stepper">
      <button aria-label="Fewer" disabled={value <= min} onClick={() => onChange(value - 1)}>
        <Icon name="minus" size={16} />
      </button>
      <em aria-live="polite">{value}</em>
      <button className="stepper__plus" aria-label="More" disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Icon name="plus" size={16} />
      </button>
    </div>
  )
}

/* ---------- Segmented control ---------- */
export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="radiogroup">
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={o.value === value} className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* ---------- Quiz top bar (kid) ---------- */
export function QuizTopBar({ progress, streak, onClose }: { progress: number; streak: number; onClose?: () => void }) {
  return (
    <div className="qtop">
      <button className="qtop__x" aria-label="Leave quiz (grown-ups only)" onClick={onClose}>
        <Icon name="x" size={26} />
      </button>
      <ProgressBar value={progress} />
      <StreakPill days={streak} />
    </div>
  )
}

/* ---------- Feedback sheet ---------- */
interface FeedbackSheetProps {
  kind: 'correct' | 'oops'
  title: string
  message: ReactNode
  buttonLabel: string
  xp?: number
  onContinue?: () => void
  /** Render in place (for the component sheet) instead of fixed to the viewport bottom. */
  inline?: boolean
  /** Custom Kitsi (e.g. with the child's crown and subject colour). */
  kitsi?: ReactNode
}

export function FeedbackSheet({ kind, title, message, buttonLabel, xp, onContinue, inline, kitsi }: FeedbackSheetProps) {
  const ok = kind === 'correct'
  return (
    <div className={`sheet sheet--${ok ? 'ok' : 'no'} ${inline ? 'sheet--inline' : ''}`} role="status">
      <span className="sheet__kitsi">{kitsi ?? <Kitsi pose={ok ? 'happy' : 'oops'} size={128} />}</span>
      {ok && xp ? <span className="sheet__xp"><XpPill xp={xp} /></span> : null}
      <div className="sheet__hd">
        <span className="sheet__badge">
          <Icon name={ok ? 'check' : 'x'} size={22} />
        </span>
        {title}
      </div>
      <p>{message}</p>
      <Button variant={ok ? 'green' : 'coral'} block onClick={onContinue}>
        {buttonLabel}
      </Button>
    </div>
  )
}

/* ---------- Usage meter ---------- */
/** Free at launch: the Upgrade link shows only once a paid plan exists (pass upgradeHref). */
export function UsageMeter({ used, limit, upgradeHref }: { used: number; limit: number; upgradeHref?: string }) {
  return (
    <div className="usage">
      <div className="usage__row">
        <span>
          <b>{used}</b> of {limit} free pages this month
        </span>
        {upgradeHref && <a href={upgradeHref}>Upgrade</a>}
      </div>
      <div className="usage__bar">
        <i style={{ width: `${Math.min(100, (used / limit) * 100)}%` }} />
      </div>
    </div>
  )
}

/* ---------- Empty state ---------- */
export function EmptyState({ pose = 'sleepy', title, help, action }: { pose?: KitsiPose; title: string; help: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <Kitsi pose={pose} size={96} />
      <h3 className="t-title">{title}</h3>
      <p className="t-body t-muted">{help}</p>
      {action}
    </div>
  )
}

/* ---------- Toast ---------- */
export function Toast({ children, onUndo, action = 'Undo' }: { children: ReactNode; onUndo?: () => void; action?: string }) {
  return (
    <div className="toast" role="status">
      {children}
      {onUndo && <button onClick={onUndo}>{action}</button>}
    </div>
  )
}

/* ---------- PIN pad (parent gate) ---------- */
export function PinPad({ length, error, onKey }: { length: number; error?: boolean; onKey: (k: string) => void }) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫']
  return (
    <div className="pin">
      <div className={`pin__dots ${error ? 'pin__dots--shake' : ''}`} aria-label={`${length} of 4 digits entered`}>
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className={i < length ? 'on' : ''} />
        ))}
      </div>
      <div className="pin__keys">
        {keys.map((k, i) =>
          k ? (
            <button key={i} onClick={() => onKey(k)} aria-label={k === '⌫' ? 'Delete' : k}>
              {k}
            </button>
          ) : (
            <span key={i} />
          ),
        )}
      </div>
    </div>
  )
}
