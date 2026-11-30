import { useEffect, useRef, useState, type ReactNode } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { store, useStoreVersion } from './data/store'
import { CreateFlow } from './pages/create/CreateFlow'
import { DraftProvider } from './pages/create/draft'
import { DesignSystem } from './pages/DesignSystem'
import { AppShell } from './pages/grown/AppShell'
import { Home } from './pages/grown/Home'
import { Library } from './pages/grown/Library'
import { ChildrenSettings, KidModeSettings, Me, PrivacySettings } from './pages/grown/Me'
import { Progress } from './pages/grown/Progress'
import { Results } from './pages/grown/Results'
import { SetDetail } from './pages/grown/SetDetail'
import { WeeklyReport } from './pages/grown/WeeklyReport'
import { KidRound } from './pages/kid/KidRound'
import { WhosPlaying } from './pages/kid/WhosPlaying'
import { ErrorBoundary, NotFound } from './pages/system/System'
import { Splash, Welcome } from './pages/welcome/Welcome'

/** Signed-out grown-ups go to sign-in; signed-in ones finish setup first. */
function RequireSession({ children }: { children: ReactNode }) {
  useStoreVersion()
  const s = store.session()
  if (!s) return <Navigate to="/welcome" replace />
  if (!s.onboarded) return <Navigate to="/welcome/role" replace />
  return children
}

/** D3: reopening the app while a kid round was open goes straight back into kid mode. */
function KidResume({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const nav = useNavigate()
  const [target] = useState(() => (!pathname.startsWith('/play') && store.session() ? store.kidActive() : null))
  const done = useRef(false)
  useEffect(() => {
    if (target && !done.current) {
      done.current = true
      nav(target, { replace: true })
    }
  }, [target, nav])
  return children
}

// A1 shows on an installed-app launch only (the web skips it).
const standalone = typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches

// HashRouter so the build works on any static host and inside Capacitor later.
// The draft lives above the routes so Home, Set detail and Results can start the create flow with a set loaded.
export default function App() {
  const [booting, setBooting] = useState(standalone)
  if (booting) return <Splash onDone={() => setBooting(false)} />
  return (
    <ErrorBoundary>
      <HashRouter>
        <DraftProvider>
          <KidResume>
            <Routes>
              <Route path="/welcome/*" element={<Welcome />} />
              <Route path="/splash" element={<Splash />} />
              <Route element={<RequireSession><AppShell /></RequireSession>}>
                <Route path="/" element={<Home />} />
                <Route path="/library" element={<Library />} />
                <Route path="/sets/:id" element={<SetDetail />} />
                <Route path="/results/:roundId" element={<Results />} />
                <Route path="/progress" element={<Progress />} />
                <Route path="/progress/:childId/week/:date" element={<WeeklyReport />} />
                <Route path="/me" element={<Me />}>
                  <Route path="children" element={<ChildrenSettings />} />
                  <Route path="kid-mode" element={<KidModeSettings />} />
                  <Route path="privacy" element={<PrivacySettings />} />
                </Route>
              </Route>
              <Route path="/design" element={<DesignSystem />} />
              <Route path="/create/*" element={<RequireSession><CreateFlow /></RequireSession>} />
              <Route path="/play" element={<RequireSession><WhosPlaying /></RequireSession>} />
              <Route path="/play/:childId" element={<RequireSession><KidRound /></RequireSession>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </KidResume>
        </DraftProvider>
      </HashRouter>
    </ErrorBoundary>
  )
}
