import { Navigate, Route, Routes } from 'react-router-dom'
import { Build } from './Build'
import { DraftProvider } from './draft'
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
  return (
    <DraftProvider>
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
    </DraftProvider>
  )
}
