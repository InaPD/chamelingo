import { HashRouter, Route, Routes } from 'react-router-dom'
import { DesignSystem } from './pages/DesignSystem'
import { QuizDemo } from './pages/QuizDemo'

// HashRouter so the build works on any static host and inside Capacitor later.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<DesignSystem />} />
        <Route path="/quiz-demo" element={<QuizDemo />} />
      </Routes>
    </HashRouter>
  )
}
