import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { Button, Toast } from '../../components/ui'
import { MAX_CHILDREN, store, useStoreVersion } from '../../data/store'
import { ChildForm, firstFreeAvatar, type ChildDraft } from '../grown/ChildForm'
import { ChildAvatar } from '../grown/parts'
import { useOnline } from '../grown/AppShell'
import { LockGuide } from './LockGuide'
import { PinSetup } from './PinSetup'
import '../grown/grown.css'
import './welcome.css'

/** Sign-in and first-run setup (A1 to A8). Mock auth until Supabase is connected. */
export function Welcome() {
  return (
    <Routes>
      <Route index element={<SignIn />} />
      <Route path="email" element={<CheckEmail />} />
      <Route path="role" element={<Role />} />
      <Route path="children" element={<Children />} />
      <Route path="pin" element={<Pin />} />
      <Route path="lock" element={<Lock />} />
      <Route path="*" element={<Navigate to="/welcome" replace />} />
    </Routes>
  )
}

function Frame({ children, step, back, wide }: { children: ReactNode; step?: number; back?: () => void; wide?: boolean }) {
  return (
    <div className="welcome">
      <i className="blob blob--1" />
      <i className="blob blob--2" />
      <i className="blob blob--3" />
      <div className={`wcard ${wide ? 'wcard--wide' : ''}`}>
        {(back || step) && (
          <div className="wcard__top">
            {back ? <button className="page__back" aria-label="Back" onClick={back}><Icon name="back" size={24} /></button> : <span />}
            {step && <span className="ftop__step">Step {step} of 4</span>}
          </div>
        )}
        {children}
      </div>
    </div>
  )
}

/** A1: brand moment while the session loads. Web shows it only on an installed-app launch. */
export function Splash({ onDone }: { onDone?: () => void }) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 3000)
    const d = onDone && setTimeout(onDone, 1400)
    return () => {
      clearTimeout(t)
      if (d) clearTimeout(d)
    }
  }, [onDone])
  return (
    <div className="splash" role="status" aria-label="Loading Camelingo">
      <Kitsi pose="hello" size={160} />
      <b className="wordmark">Camelingo</b>
      <span className="dots"><i /><i /><i /></span>
      <small className={slow ? '' : 'invisible'}>Still waking up…</small>
    </div>
  )
}

const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim())

/** A3: one screen for sign up and sign in (magic link, Apple, Google). Adults only. */
function SignIn() {
  const nav = useNavigate()
  const online = useOnline()
  const [email, setEmail] = useState('')
  const [touched, setTouched] = useState(false)
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const session = store.session()
  if (session) return <Navigate to={session.onboarded ? '/' : '/welcome/role'} replace />

  const send = () => {
    setTouched(true)
    if (!validEmail(email)) return
    setSending(true)
    setFailed(false)
    setTimeout(() => {
      setSending(false)
      if (!navigator.onLine) return setFailed(true)
      nav(`/welcome/email?to=${encodeURIComponent(email.trim())}`)
    }, 900)
  }
  const social = (provider: string) => {
    store.signIn(`${provider}@example.com`, { name: 'Sam' })
    nav('/welcome/role')
  }

  return (
    <Frame>
      <div className="wpeek"><Kitsi pose="hello" size={96} /></div>
      <h1 className="w-title">Make quizzes from any page</h1>
      <p className="w-sub">Snap a textbook page. Kitsi turns it into a game your child can play.</p>
      <div className="w-stack">
        <button className="social social--apple" disabled={!online} onClick={() => social('apple')}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.4 2-3.6 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.2 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.5-4zM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z" /></svg>
          Continue with Apple
        </button>
        <button className="social" disabled={!online} onClick={() => social('google')}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.2c0-.8-.1-1.4-.2-2.1H12v4h5.9c-.3 1.4-1 2.5-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-7.9z" /><path fill="#34A853" d="M12 23c3 0 5.5-1 7.2-2.7l-3.5-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.2v2.8C4 20.5 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.8 14.1c-.2-.7-.4-1.4-.4-2.1s.1-1.4.4-2.1V7.1H2.2C1.4 8.6 1 10.2 1 12s.4 3.4 1.2 4.9l3.6-2.8z" /><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.1-3.1C17.5 2.2 15 1 12 1 7.7 1 4 3.5 2.2 7.1l3.6 2.8C6.7 7.3 9.1 5.4 12 5.4z" /></svg>
          Continue with Google
        </button>
        <div className="or"><span>or</span></div>
        <label className="field">
          Email
          <input type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={email} aria-invalid={touched && !validEmail(email)} onChange={(e) => setEmail(e.target.value)} onBlur={() => email && setTouched(true)} onKeyDown={(e) => e.key === 'Enter' && send()} />
          {touched && !validEmail(email) && <span className="field-error">That doesn't look like an email address.</span>}
        </label>
        <Button size="grownup" block disabled={sending} onClick={send}>
          {sending ? <span className="spinner spinner--btn" aria-label="Sending" /> : 'Continue with email'}
        </Button>
      </div>
      <p className="w-foot">For parents and teachers. By continuing you agree to the <a href="#/welcome">Terms</a> and <a href="#/welcome">Privacy Policy</a>.</p>
      <button className="link-btn w-demo" onClick={() => (store.signIn('alex@example.com', { demo: true }), nav('/'))}>Preview: skip to the demo account</button>
      {failed && (
        <div className="toast-wrap">
          <Toast onUndo={send} action="Retry">Couldn't send the link. Check your connection.</Toast>
        </div>
      )}
    </Frame>
  )
}

const mask = (e: string) => {
  const [u, d] = e.split('@')
  return `${u.slice(0, 2)}${'•'.repeat(Math.max(1, u.length - 2))}@${d ?? ''}`
}

/** A4: magic link sent. "Open email app" is native only. */
function CheckEmail() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const to = params.get('to') ?? ''
  const expired = params.get('expired') === '1'
  const [wait, setWait] = useState(30)
  const [resent, setResent] = useState(false)
  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])
  useEffect(() => {
    if (!resent) return
    const t = setTimeout(() => setResent(false), 3000)
    return () => clearTimeout(t)
  }, [resent])

  if (expired) {
    return (
      <Frame back={() => nav('/welcome')}>
        <div className="envelope"><Kitsi pose="oops" size={84} /></div>
        <h1 className="w-title">That link expired</h1>
        <p className="w-sub">Sign-in links work for 1 hour. Send a new one.</p>
        <Button size="grownup" block onClick={() => nav(`/welcome/email?to=${encodeURIComponent(to)}`, { replace: true })}>Send a new link</Button>
      </Frame>
    )
  }
  return (
    <Frame back={() => nav('/welcome')}>
      <div className="envelope">
        <span className="envelope__flap" />
        <Kitsi pose="happy" size={84} className="envelope__kitsi" />
      </div>
      <h1 className="w-title">Check your email</h1>
      <p className="w-sub">We sent a sign-in link to <b>{mask(to)}</b>. Open it on this device.</p>
      <div className="w-stack">
        <Button size="grownup" variant="ghost" block disabled={wait > 0} onClick={() => (setWait(30), setResent(true))}>
          {wait > 0 ? `Resend in ${wait} s` : 'Resend'}
        </Button>
        <button className="link-btn" style={{ alignSelf: 'center' }} onClick={() => nav('/welcome')}>Use a different email</button>
      </div>
      <button className="link-btn w-demo" onClick={() => (store.signIn(to), nav('/welcome/role'))}>Preview: open the link</button>
      {resent && <div className="toast-wrap"><Toast>Sent a new link</Toast></div>}
    </Frame>
  )
}

/** A5: parent or teacher. Changes Home; can be changed later in settings. */
function Role() {
  const nav = useNavigate()
  const session = store.session()
  const [role, setRole] = useState<'parent' | 'teacher' | 'both' | null>(null)
  if (!session) return <Navigate to="/welcome" replace />
  const next = () => {
    if (!role) return
    store.updateSession({ role: role === 'teacher' ? 'teacher' : 'parent', teamGame: role !== 'parent' })
    nav(role === 'teacher' ? '/welcome/pin' : '/welcome/children')
  }
  return (
    <Frame step={1}>
      <h1 className="w-title">How will you use it, {session.name}?</h1>
      <div className="roles" role="radiogroup">
        <button role="radio" aria-checked={role === 'parent'} className={`rolecard ${role === 'parent' ? 'on' : ''}`} onClick={() => setRole('parent')}>
          <span className="rolecard__art"><Kitsi pose="happy" size={72} /><span className="rolecard__kid" /></span>
          <b>I'm a parent</b>
          <small>My children play on my phone or tablet.</small>
        </button>
        <button role="radio" aria-checked={role === 'teacher'} className={`rolecard ${role === 'teacher' ? 'on' : ''}`} onClick={() => setRole('teacher')}>
          <span className="rolecard__art"><span className="rolecard__board">a+b</span><Kitsi pose="pointing" size={72} /></span>
          <b>I'm a teacher</b>
          <small>My class plays together on a projector.</small>
        </button>
      </div>
      <button className={`link-btn ${role === 'both' ? 'on' : ''}`} style={{ alignSelf: 'center' }} onClick={() => setRole('both')} aria-pressed={role === 'both'}>
        {role === 'both' ? <><Icon name="check" size={16} /> Tutor or both: parent setup with class games on</> : "I'm a tutor or both"}
      </button>
      <Button size="grownup" block disabled={!role} onClick={next}>Continue</Button>
    </Frame>
  )
}

/** A7: who will play. Up to 10; can be skipped. */
function Children() {
  useStoreVersion()
  const nav = useNavigate()
  const kids = store.listChildren()
  const taken = kids.map((c) => c.avatar)
  const [draft, setDraft] = useState<ChildDraft>({ nickname: '', grade: '', avatar: firstFreeAvatar(taken) })
  if (!store.session()) return <Navigate to="/welcome" replace />
  const valid = draft.nickname.trim().length > 0
  const add = () => {
    if (!valid) return false
    store.addChild({ nickname: draft.nickname.trim(), grade: draft.grade || undefined, avatar: draft.avatar })
    setDraft({ nickname: '', grade: '', avatar: firstFreeAvatar([...taken, draft.avatar]) })
    return true
  }
  const full = kids.length >= MAX_CHILDREN
  return (
    <Frame step={2} back={() => nav('/welcome/role')}>
      <h1 className="w-title">{kids.length ? 'Anyone else?' : 'Who will play?'}</h1>
      {kids.length > 0 && (
        <div className="kids">
          {kids.map((c) => <span key={c.id} className="kid-chip"><ChildAvatar child={c} size={32} />{c.nickname}</span>)}
        </div>
      )}
      {full ? (
        <p className="limit-msg">You can have up to {MAX_CHILDREN} children.</p>
      ) : (
        <>
          <ChildForm value={draft} onChange={setDraft} taken={taken} autoFocus />
          <button className="link-btn" style={{ alignSelf: 'flex-start' }} disabled={!valid} onClick={add}><Icon name="plus" size={16} /> Add another child</button>
        </>
      )}
      <Button size="grownup" block disabled={!valid && !kids.length} onClick={() => ((valid ? add() : true) && nav('/welcome/pin'))}>Continue</Button>
      {!kids.length && <button className="link-btn" style={{ alignSelf: 'center' }} onClick={() => nav('/welcome/pin')}>Skip for now</button>}
    </Frame>
  )
}

/** A6: the PIN that guards leaving kid mode. */
function Pin() {
  const nav = useNavigate()
  const [holdInfo, setHoldInfo] = useState(false)
  if (!store.session()) return <Navigate to="/welcome" replace />
  if (holdInfo) {
    return (
      <Frame step={3} back={() => setHoldInfo(false)}>
        <Kitsi pose="guard" size={88} />
        <h1 className="w-title">Press and hold to leave</h1>
        <p className="w-sub">Leaving kid mode needs a 3-second press. Easier for you, but older children will figure it out. You can switch to a PIN in settings.</p>
        <Button size="grownup" block onClick={() => (store.updateSettings({ exitMethod: 'hold' }), nav('/welcome/lock'))}>Use press-and-hold</Button>
        <button className="link-btn" style={{ alignSelf: 'center' }} onClick={() => setHoldInfo(false)}>Set a PIN instead</button>
      </Frame>
    )
  }
  return (
    <Frame step={3} back={() => nav(-1)}>
      <PinSetup onHold={() => setHoldInfo(true)} onDone={(pin) => (store.updateSettings({ pin, exitMethod: 'pin' }), nav('/welcome/lock'))} />
    </Frame>
  )
}

/** A8 (web): install tip + how the app locks the phone. */
function Lock() {
  const nav = useNavigate()
  if (!store.session()) return <Navigate to="/welcome" replace />
  const done = () => {
    store.updateSession({ onboarded: true })
    nav('/', { replace: true })
  }
  return (
    <Frame step={4} back={() => nav('/welcome/pin')} wide>
      <h1 className="w-title">Lock your phone for kids</h1>
      <p className="w-sub">Kid mode hides the rest of the app. A phone lock stops your child from leaving it.</p>
      <LockGuide />
      <Button size="grownup" block onClick={done}>Done</Button>
      <button className="link-btn" style={{ alignSelf: 'center' }} onClick={done}>I'll do it later</button>
    </Frame>
  )
}
