import { HashRouter, Route, Routes } from 'react-router-dom'
import { CreateFlow } from './pages/create/CreateFlow'
import { DesignSystem } from './pages/DesignSystem'
import { Home } from './pages/Home'
import { KidRound } from './pages/kid/KidRound'
import { WhosPlaying } from './pages/kid/WhosPlaying'

// HashRouter so the build works on any static host and inside Capacitor later.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/design" element={<DesignSystem />} />
        <Route path="/create/*" element={<CreateFlow />} />
        <Route path="/play" element={<WhosPlaying />} />
        <Route path="/play/:childId" element={<KidRound />} />
      </Routes>
    </HashRouter>
  )
}
