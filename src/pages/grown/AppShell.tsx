import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Icon, type IconName } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { Button, UsageMeter } from '../../components/ui'
import { FREE_PAGES, store, useStoreVersion } from '../../data/store'
import '../create/create.css'
import './grown.css'

const tabs: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/library', label: 'Library', icon: 'library' },
  { to: '/progress', label: 'Progress', icon: 'chart' },
  { to: '/me', label: 'Me', icon: 'user' },
]

// eslint-disable-next-line react-refresh/only-export-components
export function useOnline() {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

/** Grown-up shell: bottom tab bar with a raised Snap button on phones, left sidebar on desktop. */
export function AppShell() {
  useStoreVersion()
  const nav = useNavigate()
  const online = useOnline()
  const used = store.pagesUsedThisMonth()
  return (
    <div className="shell">
      <aside className="side">
        <div className="side__logo">
          <Kitsi pose="happy" size={44} />
          <b>Camelingo</b>
        </div>
        <Button size="grownup" icon="camera" disabled={!online} onClick={() => nav('/create')}>Snap a page</Button>
        <nav className="side__nav">
          {tabs.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}>
              <Icon name={t.icon} /> {t.label}
            </NavLink>
          ))}
        </nav>
        <div className="side__usage">
          <UsageMeter used={Math.min(used, FREE_PAGES)} limit={FREE_PAGES} />
        </div>
      </aside>
      <div className="shell__main">
        {!online && <div className="offline">You're offline. Saved quizzes still play.</div>}
        <Outlet />
      </div>
      <nav className="tabbar">
        {tabs.slice(0, 2).map((t) => <Tab key={t.to} {...t} />)}
        <button className="tabbar__snap" aria-label="Snap a page" disabled={!online} onClick={() => nav('/create')}>
          <Icon name="camera" size={28} />
        </button>
        {tabs.slice(2).map((t) => <Tab key={t.to} {...t} />)}
      </nav>
    </div>
  )
}

function Tab({ to, label, icon }: { to: string; label: string; icon: IconName }) {
  return (
    <NavLink to={to} end={to === '/'} className={({ isActive }) => `tab ${isActive ? 'on' : ''}`}>
      <Icon name={icon} size={24} />
      <span>{label}</span>
    </NavLink>
  )
}
