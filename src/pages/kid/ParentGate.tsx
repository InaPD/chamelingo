import { useEffect, useRef, useState } from 'react'
import { Kitsi } from '../../components/Mascot'
import { Button, PinPad } from '../../components/ui'
import { store } from '../../data/store'

const COOLDOWN_S = 30

interface Props {
  onBack: () => void
  onLeave: () => void
  onSettings: () => void
}

/** D7: calm, adult-looking gate. Wrong PIN shakes; 3 wrong = 30 s cooldown. */
export function ParentGate({ onBack, onLeave, onSettings }: Props) {
  const [pin, setPin] = useState('')
  const [shake, setShake] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [cooldownUntil, setCooldownUntil] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [unlocked, setUnlocked] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [sent, setSent] = useState(false)
  const settings = store.settings()
  const PIN = settings.pin ?? '1234'
  const hold = settings.exitMethod === 'hold'
  const remaining = Math.max(0, Math.ceil((cooldownUntil - now) / 1000))

  useEffect(() => {
    if (!cooldownUntil) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [cooldownUntil])

  const onKey = (k: string) => {
    if (remaining) return
    if (k === '⌫') return setPin((p) => p.slice(0, -1))
    const next = (pin + k).slice(0, 4)
    setPin(next)
    if (next.length < 4) return
    if (next === PIN) {
      setUnlocked(true)
      return
    }
    const w = wrong + 1
    setWrong(w)
    setShake(Date.now())
    setTimeout(() => setPin(''), 350)
    if (w >= 3) {
      setWrong(0)
      setNow(Date.now())
      setCooldownUntil(Date.now() + COOLDOWN_S * 1000)
    }
  }

  return (
    <div className="gate" role="dialog" aria-modal="true" aria-label="Grown-ups only">
      <div className="gate__card">
        {unlocked ? (
          <>
            <b className="gate__title">What would you like to do?</b>
            <div className="gate__choices">
              <Button size="grownup" variant="coral" block onClick={onLeave}>Leave quiz</Button>
              <Button size="grownup" variant="ghost" block onClick={onSettings}>Parent settings</Button>
              <Button size="grownup" variant="green" block onClick={onBack}>Back to quiz</Button>
            </div>
            <small className="gate__hint">Leaving saves this round as unfinished.</small>
          </>
        ) : remaining ? (
          <>
            <Kitsi pose="guard" size={72} />
            <b className="gate__title">Ask a grown-up to help</b>
            <p className="gate__sub">Try again in {remaining} s</p>
          </>
        ) : forgot ? (
          <>
            <b className="gate__title">Forgot your PIN?</b>
            <p className="gate__sub">{sent ? `We sent a reset link to ${store.account().email || 'your email'}.` : 'We\u2019ll email you a link to set a new one.'}</p>
            {!sent && <Button size="grownup" block onClick={() => setSent(true)}>Email me a link</Button>}
            <Button size="compact" variant="ghost" onClick={() => setForgot(false)}>Back</Button>
          </>
        ) : hold ? (
          <>
            <Kitsi pose="guard" size={64} />
            <b className="gate__title">Grown-ups only</b>
            <p className="gate__sub">Press and hold for 3 seconds</p>
            <HoldButton onDone={() => setUnlocked(true)} />
          </>
        ) : (
          <>
            <Kitsi pose="guard" size={64} />
            <b className="gate__title">Grown-ups only</b>
            <p className="gate__sub">Enter your PIN to leave kid mode</p>
            <div key={shake}>
              <PinPad length={pin.length} error={!!shake} onKey={onKey} />
            </div>
            <button className="gate__link" onClick={() => setForgot(true)}>Forgot PIN?</button>
            {PIN === '1234' && <small className="gate__hint">Preview PIN: 1234</small>}
          </>
        )}
      </div>
      {!unlocked && (
        <div className="gate__kid">
          <Button variant="green" block onClick={onBack}>Back to the quiz</Button>
        </div>
      )}
    </div>
  )
}

/** Weaker exit for young kids: a 3-second press. */
function HoldButton({ onDone }: { onDone: () => void }) {
  const [p, setP] = useState(0)
  const timer = useRef(0)
  const start = () => {
    const t0 = Date.now()
    clearInterval(timer.current)
    timer.current = window.setInterval(() => {
      const v = Math.min(1, (Date.now() - t0) / 3000)
      setP(v)
      if (v >= 1) {
        clearInterval(timer.current)
        onDone()
      }
    }, 50)
  }
  const stop = () => {
    clearInterval(timer.current)
    setP(0)
  }
  useEffect(() => () => clearInterval(timer.current), [])
  return (
    <button className="holdbtn" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onContextMenu={(e) => e.preventDefault()}>
      <i style={{ width: `${p * 100}%` }} />
      <span>Hold to unlock</span>
    </button>
  )
}
