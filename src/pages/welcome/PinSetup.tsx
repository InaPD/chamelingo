import { useEffect, useState } from 'react'
import { Kitsi } from '../../components/Mascot'
import { PinPad } from '../../components/ui'

const obvious = ['1234', '0000', '1111', '2222', '3333', '4444', '5555', '6666', '7777', '8888', '9999', '4321', '1212', '2580']

/** A6: set and confirm a 4-digit PIN. Obvious PINs get a gentle warning, not a block. Keyboard digits work on desktop. */
export function PinSetup({ onDone, onHold, title = 'Set a grown-up PIN' }: { onDone: (pin: string) => void; onHold?: () => void; title?: string }) {
  const [first, setFirst] = useState<string | null>(null)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(0)
  const [warned, setWarned] = useState<string | null>(null)

  const onKey = (k: string) => {
    setError('')
    if (k === '⌫') return setPin((p) => p.slice(0, -1))
    if (pin.length >= 4) return
    const next = (pin + k).slice(0, 4)
    setPin(next)
    if (next.length < 4) return
    setTimeout(() => {
      if (!first) {
        if (obvious.includes(next) && warned !== next) {
          setWarned(next)
          setPin('')
          return
        }
        setFirst(next)
        setPin('')
      } else if (next === first) {
        onDone(next)
      } else {
        setError("PINs don't match. Try again.")
        setShake(Date.now())
        setFirst(null)
        setPin('')
      }
    }, 150)
  }

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) onKey(e.key)
      else if (e.key === 'Backspace') onKey('⌫')
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  return (
    <div className="pinsetup">
      <Kitsi pose="guard" size={88} />
      <h1 className="w-title">{first ? 'Enter it again' : title}</h1>
      <p className="w-sub">{first ? 'Just to be sure.' : 'Your child will need this to leave kid mode. Pick one they don’t know.'}</p>
      {warned && !first && <p className="warn-row">{warned} is easy to guess. Type it again to use it anyway, or pick another.</p>}
      {error && <p className="inline-error">{error}</p>}
      <div key={shake}>
        <PinPad length={pin.length} error={!!error} onKey={onKey} />
      </div>
      {onHold && !first && (
        <button className="link-btn" onClick={onHold}>Use press-and-hold instead</button>
      )}
    </div>
  )
}
