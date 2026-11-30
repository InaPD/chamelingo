import { HashRouter, Route, Routes } from 'react-router-dom'
import { CreateFlow } from './pages/create/CreateFlow'
import { DraftProvider } from './pages/create/draft'
import { DesignSystem } from './pages/DesignSystem'
import { AppShell } from './pages/grown/AppShell'
import { Home } from './pages/grown/Home'
import { Library } from './pages/grown/Library'
import { Me } from './pages/grown/Me'
import { Progress } from './pages/grown/Progress'
import { Results } from './pages/grown/Results'
import { SetDetail } from './pages/grown/SetDetail'
import { WeeklyReport } from './pages/grown/WeeklyReport'
import { KidRound } from './pages/kid/KidRound'
import { WhosPlaying } from './pages/kid/WhosPlaying'

// HashRouter so the build works on any static host and inside Capacitor later.
// The draft lives above the routes so Home, Set detail and Results can start the create flow with a set loaded.
export default function App() {
  return (
    <HashRouter>
      <DraftProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<Home />} />
            <Route path="/library" element={<Library />} />
            <Route path="/sets/:id" element={<SetDetail />} />
            <Route path="/results/:roundId" element={<Results />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/progress/:childId/week/:date" element={<WeeklyReport />} />
            <Route path="/me" element={<Me />} />
          </Route>
          <Route path="/design" element={<DesignSystem />} />
          <Route path="/create/*" element={<CreateFlow />} />
          <Route path="/play" element={<WhosPlaying />} />
          <Route path="/play/:childId" element={<KidRound />} />
        </Routes>
      </DraftProvider>
    </HashRouter>
  )
}
