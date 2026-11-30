import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Button } from '../../components/ui'
import { useDraft } from './draft'
import { FlowTopBar } from './parts'

/** C3: rotate, reorder or delete pages. Corner cropping comes later (auto-crop should cover most cases). */
export function Pages() {
  const nav = useNavigate()
  const { pages, updatePages } = useDraft()
  const [sel, setSel] = useState(0)
  const page = pages[Math.min(sel, pages.length - 1)]

  if (!page) {
    return (
      <div className="flow">
        <FlowTopBar title="Pages" back={() => nav(-1)} />
        <main className="flow__main center">
          <p className="t-body t-muted">No pages yet.</p>
          <Button size="grownup" icon="camera" onClick={() => nav('/create')}>Add a page</Button>
        </main>
      </div>
    )
  }

  const idx = pages.indexOf(page)
  const rotate = () => updatePages(pages.map((p) => (p === page ? { ...p, rotation: (((p.rotation + 1) % 4) as 0 | 1 | 2 | 3) } : p)))
  const remove = () => {
    updatePages(pages.filter((p) => p !== page))
    setSel(Math.max(0, idx - 1))
  }
  const move = (d: -1 | 1) => {
    const j = idx + d
    if (j < 0 || j >= pages.length) return
    const next = [...pages]
    ;[next[idx], next[j]] = [next[j], next[idx]]
    updatePages(next)
    setSel(j)
  }

  return (
    <div className="flow">
      <FlowTopBar title={`Page ${idx + 1} of ${pages.length}`} back={() => nav(-1)} />
      <main className="flow__main pages">
        <div className="pages__preview">
          <img src={page.dataUrl} alt={`Page ${idx + 1}`} style={{ transform: `rotate(${page.rotation * 90}deg)` }} />
        </div>
        <div className="pages__side">
          <div className="pages__tools">
            <Button size="compact" variant="ghost" icon="refresh" onClick={rotate}>Rotate</Button>
            <Button size="compact" variant="ghost" icon="back" disabled={idx === 0} onClick={() => move(-1)}>Move left</Button>
            <Button size="compact" variant="ghost" disabled={idx === pages.length - 1} onClick={() => move(1)}>Move right ›</Button>
            <Button size="compact" variant="coral" icon="trash" onClick={remove}>Delete</Button>
          </div>
          <div className="strip">
            {pages.map((p, i) => (
              <button key={p.id} className={`strip__page ${p === page ? 'strip__page--on' : ''}`} onClick={() => setSel(i)} aria-label={`Page ${i + 1}`}>
                <img src={p.dataUrl} alt="" style={{ transform: `rotate(${p.rotation * 90}deg)` }} />
                <span>{i + 1}</span>
              </button>
            ))}
            <button className="strip__page strip__page--add" aria-label="Add a page" onClick={() => nav('/create')}>
              <Icon name="plus" />
            </button>
          </div>
        </div>
      </main>
      <footer className="flow__foot">
        <Button size="grownup" onClick={() => nav('/create/build')}>Done</Button>
      </footer>
    </div>
  )
}
