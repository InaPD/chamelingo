import { Component, type ErrorInfo, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Kitsi } from '../../components/Mascot'
import { Button } from '../../components/ui'
import '../welcome/welcome.css'

/** H1: no connection. Making quizzes needs the internet; saved quizzes still play. */
export function NoConnection({ inline }: { inline?: boolean }) {
  const nav = useNavigate()
  return (
    <div className={`sys ${inline ? 'sys--inline' : ''}`} role="alert">
      <Kitsi pose="sleepy" size={120} />
      <h1>You're offline</h1>
      <p>Making a quiz needs the internet. Saved quizzes still play.</p>
      <div className="row-gap">
        <Button size="grownup" onClick={() => location.reload()}>Try again</Button>
        <Button size="grownup" variant="ghost" onClick={() => nav('/library')}>Saved quizzes</Button>
      </div>
    </div>
  )
}

/** H2: 404. */
export function NotFound() {
  const nav = useNavigate()
  return (
    <div className="sys">
      <Kitsi pose="oops" size={120} />
      <h1>This page went for a walk</h1>
      <p>The link may be old, or the set was deleted.</p>
      <Button size="grownup" onClick={() => nav('/')}>Go home</Button>
    </div>
  )
}

/** H3: camera blocked. Steps depend on the browser; "Add photos" always works. */
export function CameraDenied({ onPhotos }: { onPhotos: () => void }) {
  const ua = navigator.userAgent
  const ios = /iPad|iPhone|iPod/.test(ua)
  const steps = ios
    ? ['Tap aA in the address bar.', 'Tap Website Settings.', 'Set Camera to Allow, then reload.']
    : /Firefox/.test(ua)
      ? ['Click the camera icon in the address bar.', 'Remove the block.', 'Reload the page.']
      : ['Tap the icon left of the address.', 'Open Permissions → Camera.', 'Choose Allow, then reload.']
  return (
    <div className="vf__msg">
      <Kitsi pose="oops" size={88} />
      <b>Camera is blocked</b>
      <ol className="howfix steps">
        {steps.map((s, i) => <li key={i}><span>{i + 1}</span>{s}</li>)}
      </ol>
      <div className="row-gap">
        <button className="btn btn--grape btn--grownup" onClick={onPhotos}>Add photos instead</button>
        <button className="btn btn--ghost btn--grownup" onClick={() => location.reload()}>Reload</button>
      </div>
    </div>
  )
}

/** H2: something went wrong. Kid version stays in kid mode and never shows technical text. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Camelingo crashed', error, info.componentStack)
  }
  render() {
    const { error } = this.state
    if (!error) return this.props.children
    const kid = location.hash.startsWith('#/play')
    if (kid) {
      return (
        <div className="sys sys--kid" role="alert">
          <Kitsi pose="oops" size={150} />
          <h1>Oops, Kitsi tripped!</h1>
          <p>Let's start this quiz again.</p>
          <Button variant="green" onClick={() => location.reload()}>Start again</Button>
        </div>
      )
    }
    return (
      <div className="sys" role="alert">
        <Kitsi pose="oops" size={120} />
        <h1>Something went wrong</h1>
        <p>Your quizzes are safe. Try again, and if it keeps happening, tell us what you were doing.</p>
        <div className="row-gap">
          <Button size="grownup" onClick={() => location.reload()}>Try again</Button>
          <Button size="grownup" variant="ghost" onClick={() => ((location.hash = '#/'), location.reload())}>Go home</Button>
        </div>
        <details>
          <summary>Details for support</summary>
          <code>{error.message}</code>
        </details>
      </div>
    )
  }
}
