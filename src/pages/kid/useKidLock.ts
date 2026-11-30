import { useEffect } from 'react'

/**
 * Weak web "kid lock": the browser back button opens the parent gate instead of
 * leaving. A browser can't be truly locked; the store app uses Guided Access /
 * screen pinning instead.
 */
export function useKidLock(onEscape: () => void, active = true) {
  useEffect(() => {
    if (!active) return
    const guard = () => {
      try {
        history.pushState({ kidLock: true }, '', location.href)
      } catch {
        /* some embedded/sandboxed views block history changes */
      }
    }
    guard()
    const onPop = () => {
      guard()
      onEscape()
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [onEscape, active])
}
