import { Link } from 'react-router-dom'
import { Kitsi } from '../components/Mascot'
import { Button } from '../components/ui'
import { store } from '../data/store'
import './home.css'

/** Temporary preview hub until the grown-up home (Phase 3) exists. */
export function Home() {
  return (
    <div className="hub">
      <Kitsi pose="happy" size={140} />
      <h1>Camelingo</h1>
      <p className="t-body t-muted">Preview build. Pick what to look at.</p>
      <div className="hub__cards">
        <Link to="/create" className="hub__card">
          <b>Make a quiz</b>
          <span>Grown-up: snap or upload pages, pick task types, review every task, hand over.</span>
        </Link>
        <Link to="/play" className="hub__card">
          <b>Play a round</b>
          <span>Kid mode: The Water Cycle, 6 tasks of 4 types, flower crown, parent gate (PIN 1234).</span>
        </Link>
        <Link to="/design" className="hub__card">
          <b>Design system</b>
          <span>Colours, type, components and Kitsi poses.</span>
        </Link>
      </div>
      <Button
        size="compact"
        variant="ghost"
        onClick={() => {
          store.resetDemo()
          location.reload()
        }}
      >
        Reset demo players
      </Button>
    </div>
  )
}
