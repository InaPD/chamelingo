import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { CameraDenied } from '../system/System'
import { MAX_PAGES, useDraft } from './draft'
import { fileToDataUrl, sharpness, toJpeg } from './images'

type CamState = 'primer' | 'starting' | 'live' | 'denied' | 'unavailable'

const PRIMED = 'camelingo.camPrimed'
const wasPrimed = () => {
  try {
    return localStorage.getItem(PRIMED) === '1'
  } catch {
    return false
  }
}

/** C1: in-app camera with a sharpness check. Desktop goes to upload unless the grown-up picks the webcam. */
export function Snap() {
  const nav = useNavigate()
  const { pages, addPage } = useDraft()
  const video = useRef<HTMLVideoElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const [primed, setPrimed] = useState(wasPrimed)
  const [cam, setCam] = useState<CamState>(primed ? 'starting' : 'primer')
  const [sharp, setSharp] = useState<boolean | null>(null)
  const [flash, setFlash] = useState(false)
  const full = pages.length >= MAX_PAGES

  useEffect(() => {
    let stream: MediaStream | null = null
    let timer = 0
    let cancelled = false
    ;(async () => {
      if (!navigator.mediaDevices?.getUserMedia) return setCam('unavailable')
      // A10: explain before the browser asks, so fewer people tap "Don't allow". Skip if already allowed.
      if (!primed) {
        const state = await navigator.permissions?.query({ name: 'camera' as PermissionName }).then((p) => p.state).catch(() => 'prompt')
        if (cancelled) return
        if (state !== 'granted') return setCam('primer')
      }
      setCam('starting')
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })
        if (cancelled) return stream.getTracks().forEach((t) => t.stop())
        if (video.current) {
          video.current.srcObject = stream
          await video.current.play().catch(() => {})
        }
        setCam('live')
        // Re-check sharpness twice a second. The threshold is a first guess; tune on real phones.
        timer = window.setInterval(() => {
          const v = video.current
          if (v && v.videoWidth) setSharp(sharpness(v) > 60)
        }, 500)
      } catch (e) {
        setCam(e instanceof DOMException && e.name === 'NotAllowedError' ? 'denied' : 'unavailable')
      }
    })()
    return () => {
      cancelled = true
      clearInterval(timer)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [primed])

  const allow = () => {
    try {
      localStorage.setItem(PRIMED, '1')
    } catch {
      /* ignore */
    }
    setPrimed(true)
  }

  const shoot = () => {
    const v = video.current
    if (!v || !v.videoWidth || full) return
    addPage(toJpeg(v, v.videoWidth, v.videoHeight))
    setFlash(true)
    setTimeout(() => setFlash(false), 180)
  }

  const onFiles = async (files: FileList | null) => {
    if (!files) return
    for (const f of Array.from(files).slice(0, MAX_PAGES - pages.length)) if (f.type.startsWith('image/')) addPage(await fileToDataUrl(f))
  }

  return (
    <div className="cam">
      <header className="cam__top">
        <button className="icon-btn icon-btn--dark" aria-label="Close" onClick={() => nav('/')}>
          <Icon name="x" />
        </button>
        <b>Snap a page</b>
        <span style={{ width: 40 }} />
      </header>

      <div className="vf">
        <video ref={video} playsInline muted className={cam === 'live' ? '' : 'hidden'} />
        {cam === 'starting' && <div className="vf__msg"><span className="spinner" /></div>}
        {cam === 'primer' && (
          <div className="primer">
            <Kitsi pose="snap" size={120} />
            <b>Kitsi needs your camera to read pages</b>
            <p>Photos stay private and are deleted after 24 hours.</p>
            <button className="btn btn--grape btn--grownup" onClick={allow}>Allow camera</button>
            <button className="primer__later" onClick={() => nav('/create/upload', { replace: true })}>Not now</button>
          </div>
        )}
        {cam === 'denied' && <CameraDenied onPhotos={() => fileInput.current?.click()} />}
        {cam === 'unavailable' && (
          <div className="vf__msg">
            <Kitsi pose="oops" size={96} />
            <b>No camera found</b>
            <p>Add photos of the pages instead.</p>
            <button className="btn btn--grape btn--grownup" onClick={() => fileInput.current?.click()}>Add photos</button>
          </div>
        )}
        {cam === 'live' && (
          <>
            <i className="corner c1" /><i className="corner c2" /><i className="corner c3" /><i className="corner c4" />
            {full ? (
              <span className="okchip okchip--sun">That's plenty for one quiz</span>
            ) : sharp === false ? (
              <span className="okchip okchip--coral">Too blurry, hold still</span>
            ) : sharp ? (
              <span className="okchip"><Icon name="check" size={16} /> Sharp and readable</span>
            ) : null}
          </>
        )}
        {flash && <div className="vf__flash" />}
        {cam === 'live' && pages.length === 0 && (
        <div className="cam__kitsi" aria-hidden="true">
          <Kitsi pose="snap" size={110} />
          <span className="cam__bubble">Hold still… snap!</span>
        </div>
      )}

      </div>

      <div className="thumbs">
        {pages.map((p) => (
          <button key={p.id} className="th" style={{ backgroundImage: `url(${p.dataUrl})`, transform: `rotate(${p.rotation * 90}deg)` }} aria-label="Edit pages" onClick={() => nav('/create/pages')} />
        ))}
        {!full && <span className="th th--add" aria-hidden="true">+</span>}
        <small>{pages.length === 1 ? '1 page' : `${pages.length} pages`}</small>
      </div>

      <div className="cam__bar">
        <button className="cam__gallery" aria-label="Add from gallery" onClick={() => fileInput.current?.click()}>
          <Icon name="library" size={24} />
        </button>
        <button className="shutter" aria-label="Take photo" disabled={cam !== 'live' || full} onClick={shoot} />
        <button className="cam__next" disabled={!pages.length} onClick={() => nav('/create/build')}>
          Next ›
        </button>
      </div>
      <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} />
    </div>
  )
}
