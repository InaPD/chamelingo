import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useOnline } from '../grown/AppShell'
import { NoConnection } from '../system/System'
import { Build } from './Build'
import { Making } from './Making'
import { Pages } from './Pages'
import { Ready } from './Ready'
import { Review } from './Review'
import { Snap } from './Snap'
import { Upload } from './Upload'
import './create.css'

/** Phones start with the camera; desktops with upload (webcam is a secondary option). */
const startsWithCamera = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 1024

export function CreateFlow() {
  const online = useOnline()
  const { pathname } = useLocation()
  // H1: everything except the hand-over needs the internet (review and edit keep working once a quiz exists).
  if (!online && /\/create\/?(snap|upload|pages|build|making)?$/.test(pathname)) return <NoConnection />
  return (
    <>
      <Routes>
        <Route index element={<Navigate to={startsWithCamera() ? 'snap' : 'upload'} replace />} />
        <Route path="snap" element={<Snap />} />
        <Route path="upload" element={<Upload />} />
        <Route path="pages" element={<Pages />} />
        <Route path="build" element={<Build />} />
        <Route path="making" element={<Making />} />
        <Route path="review" element={<Review />} />
        <Route path="ready/:setId" element={<Ready />} />
      </Routes>
    </>
  )
}
