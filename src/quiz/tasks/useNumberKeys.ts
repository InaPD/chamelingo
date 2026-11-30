import { useEffect } from 'react'

/** Desktop shortcut: number keys 1..n pick an option. */
export function useNumberKeys(n: number, enabled: boolean, onPick: (i: number) => void) {
  useEffect(() => {
    if (!enabled) return
    const h = (e: KeyboardEvent) => {
      const k = Number(e.key)
      if (k >= 1 && k <= n) onPick(k - 1)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [n, enabled, onPick])
}
