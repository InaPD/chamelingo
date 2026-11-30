import { useEffect } from 'react'

/**
 * Weak web "kid lock": the browser back button opens the parent gate instead of
 * leaving. A browser can't be truly locked; the store app uses Guided Access /
 * screen pinning instead.
 */
export function useKidLock(onEscape: () => void, active = true) {
  useEffect(() => {
    if (!active) return
    history.pushState({ kidLock: true }, '', location.href)
    const onPop = () => {
      history.pushState({ kidLock: true }, '', location.href)
      onEscape()
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [onEscape, active])
}
