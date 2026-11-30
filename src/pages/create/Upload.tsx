import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { Button } from '../../components/ui'
import { MAX_PAGES, useDraft } from './draft'
import { fileToDataUrl } from './images'
import { FlowTopBar } from './parts'

/** C2: add photos from the device. The default first screen on desktop. */
export function Upload() {
  const nav = useNavigate()
  const { pages, addPage } = useDraft()
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(0)

  const add = async (files: FileList | File[]) => {
    setError(null)
    const list = Array.from(files)
    const room = MAX_PAGES - pages.length
    if (list.some((f) => f.type === 'application/pdf')) setError('PDF upload comes in a later version. For now, add photos or screenshots of the pages.')
    const images = list.filter((f) => /^image\/(jpeg|png|webp|heic|heif)$/.test(f.type) || /\.(heic|heif)$/i.test(f.name))
    const other = list.filter((f) => !images.includes(f) && f.type !== 'application/pdf')
    if (other.length) setError(`${other[0].name} isn't a photo. Use JPG, PNG or HEIC.`)
    if (images.length > room) setError(`Pick up to ${MAX_PAGES} pages. ${images.length - room} were left out.`)
    for (const f of images.slice(0, room)) {
      setBusy((b) => b + 1)
      try {
        addPage(await fileToDataUrl(f))
      } catch {
        setError(`${f.name} couldn't be opened. HEIC photos may need converting to JPG on this browser.`)
      } finally {
        setBusy((b) => b - 1)
      }
    }
  }

  return (
    <div className="flow">
      <FlowTopBar title="Add pages" step={1} back="/" />
      <main className="flow__main upload">
        <div
          className={`drop ${over ? 'drop--over' : ''}`}
          onDragOver={(e) => {
            e.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setOver(false)
            add(e.dataTransfer.files)
          }}
        >
          <Kitsi pose="snap" size={110} />
          <b>Drop photos of the pages here</b>
          <span className="t-small t-muted">JPG, PNG or HEIC · up to {MAX_PAGES} pages</span>
          <Button size="grownup" icon="plus" onClick={() => input.current?.click()}>Choose files</Button>
          <button className="link-btn" onClick={() => nav('/create/snap')}>
            <Icon name="camera" size={18} /> Use camera
          </button>
        </div>
        {error && <p className="inline-error">{error}</p>}
        {(pages.length > 0 || busy > 0) && (
          <div className="strip">
            {pages.map((p, i) => (
              <button key={p.id} className="strip__page" onClick={() => nav('/create/pages')} aria-label={`Page ${i + 1}`}>
                <img src={p.dataUrl} alt="" style={{ transform: `rotate(${p.rotation * 90}deg)` }} />
                <span>{i + 1}</span>
              </button>
            ))}
            {busy > 0 && <span className="strip__page strip__page--loading"><span className="spinner spinner--dark" /></span>}
          </div>
        )}
        <input ref={input} type="file" accept="image/*,.heic,.heif,application/pdf" multiple hidden onChange={(e) => e.target.files && add(e.target.files)} />
      </main>
      <footer className="flow__foot">
        {pages.length > 0 && <Button size="grownup" variant="ghost" onClick={() => nav('/create/pages')}>Edit pages</Button>}
        <Button size="grownup" disabled={!pages.length || busy > 0} onClick={() => nav('/create/build')}>Next</Button>
      </footer>
    </div>
  )
}
