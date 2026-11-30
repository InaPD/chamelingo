/** Photo helpers: downscale before upload (cost and speed), rotate, sharpness check. */

const MAX_SIDE = 1600

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not read this image'))
    img.src = src
  })
}

/** Draw a source (image or video frame) into a JPEG data URL, max 1600 px, with optional quarter turns. */
export function toJpeg(source: CanvasImageSource, w: number, h: number, quarterTurns = 0, maxSide = MAX_SIDE): string {
  const scale = Math.min(1, maxSide / Math.max(w, h))
  const sw = Math.round(w * scale)
  const sh = Math.round(h * scale)
  const turned = quarterTurns % 2 === 1
  const c = document.createElement('canvas')
  c.width = turned ? sh : sw
  c.height = turned ? sw : sh
  const ctx = c.getContext('2d')!
  ctx.translate(c.width / 2, c.height / 2)
  ctx.rotate((quarterTurns * Math.PI) / 2)
  ctx.drawImage(source, -sw / 2, -sh / 2, sw, sh)
  return c.toDataURL('image/jpeg', 0.85)
}

export async function fileToDataUrl(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    return toJpeg(img, img.naturalWidth, img.naturalHeight)
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Apply the grown-up's rotation and return base64 for the API. */
export async function pageForUpload(dataUrl: string, rotation: number): Promise<{ mediaType: 'image/jpeg'; base64: string }> {
  let url = dataUrl
  if (rotation) {
    const img = await loadImage(dataUrl)
    url = toJpeg(img, img.naturalWidth, img.naturalHeight, rotation)
  }
  return { mediaType: 'image/jpeg', base64: url.split(',')[1] }
}

/**
 * Rough sharpness score: variance of a Laplacian on a small grayscale frame.
 * Higher = sharper. Used for the "Sharp and readable" / "Too blurry" chip.
 */
export function sharpness(video: HTMLVideoElement): number {
  const w = 160
  const h = Math.round((video.videoHeight / video.videoWidth) * w) || 120
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(video, 0, 0, w, h)
  const d = ctx.getImageData(0, 0, w, h).data
  const g = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) g[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]
  let sum = 0
  let sum2 = 0
  let n = 0
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const lap = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]
      sum += lap
      sum2 += lap * lap
      n++
    }
  const mean = sum / n
  return sum2 / n - mean * mean
}
