import { useEffect, useState } from 'react'
import { Icon } from '../../components/Icon'
import { Button, Segmented } from '../../components/ui'

// Chrome/Edge/Android offer a PWA install prompt; keep it for the Install button.
interface InstallPrompt extends Event {
  prompt: () => Promise<void>
}
let deferred: InstallPrompt | null = null
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallPrompt
  })
}

const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

const steps = {
  ios: {
    title: 'Turn on Guided Access',
    items: ['Open Settings → Accessibility → Guided Access and switch it on.', 'Set a passcode there (it can match your PIN).', 'In kid mode, triple-click the side button to lock the screen to Camelingo.'],
  },
  android: {
    title: 'Turn on app pinning',
    items: ['Open Settings → Security → App pinning and switch it on.', 'Open recent apps, tap the Camelingo icon, then Pin.', 'To unpin, hold Back and Overview together.'],
  },
}

/**
 * A8. The web can't truly lock a phone (a child can always swipe home), so the web version is a tip
 * to install the app; the store app uses the OS lock (iPhone Guided Access, Android app pinning).
 */
export function LockGuide() {
  const [os, setOs] = useState<'ios' | 'android'>(() => (isIOS() ? 'ios' : 'android'))
  const [canInstall, setCanInstall] = useState(!!deferred)
  const [installed, setInstalled] = useState(false)
  useEffect(() => {
    const h = () => setCanInstall(true)
    window.addEventListener('beforeinstallprompt', h)
    return () => window.removeEventListener('beforeinstallprompt', h)
  }, [])
  const install = async () => {
    if (!deferred) return
    await deferred.prompt()
    deferred = null
    setCanInstall(false)
    setInstalled(true)
  }
  const s = steps[os]
  return (
    <div className="lockguide">
      <div className="tipcard">
        <Icon name="lock" size={28} />
        <div>
          <b>For a real lock, install the app</b>
          <p>In a browser, a child can still swipe out of kid mode. The app can lock the screen to Camelingo.</p>
          {canInstall ? (
            <Button size="compact" icon="up" onClick={install}>Install Camelingo</Button>
          ) : installed ? (
            <span className="t-small">Installing…</span>
          ) : (
            <span className="t-small t-muted">{isIOS() ? 'In Safari: Share → Add to Home Screen.' : 'App Store and Google Play versions are coming.'}</span>
          )}
        </div>
      </div>
      <div className="field">
        How the app locks the phone
        <Segmented options={[{ value: 'ios', label: 'iPhone / iPad' }, { value: 'android', label: 'Android' }]} value={os} onChange={setOs} />
      </div>
      <ol className="steps">
        <li className="steps__title">{s.title}</li>
        {s.items.map((t, i) => (
          <li key={i}><span>{i + 1}</span>{t}</li>
        ))}
      </ol>
    </div>
  )
}
