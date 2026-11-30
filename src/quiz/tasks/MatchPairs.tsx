import { useMemo, useState } from 'react'
import { MatchTile, type MatchState } from '../../components/ui'
import type { MatchPairsTask } from '../../domain/types'
import { sounds } from '../sounds'

interface Props {
  task: MatchPairsTask
  /** Called once every pair is matched. Mismatches lower stars only, never the score. */
  onComplete: (mismatches: number) => void
}

type Pick = { side: 'l' | 'r'; i: number }

export function MatchPairs({ task, onComplete }: Props) {
  // Right column shuffled once per task (stable across re-renders).
  const rightOrder = useMemo(() => shuffle(task.pairs.map((_, i) => i), task.id), [task])
  const [picked, setPicked] = useState<Pick | null>(null)
  const [matched, setMatched] = useState<number[]>([])
  const [bad, setBad] = useState<{ l: number; r: number; n: number } | null>(null)
  const [mismatches, setMismatches] = useState(0)

  const tap = (side: 'l' | 'r', i: number) => {
    if (matched.includes(i)) return
    sounds.pop()
    if (!picked || picked.side === side) return setPicked({ side, i })
    const l = side === 'l' ? i : picked.i
    const r = side === 'r' ? i : picked.i
    setPicked(null)
    if (l === r) {
      const m = [...matched, l]
      setMatched(m)
      sounds.chime()
      if (m.length === task.pairs.length) setTimeout(() => onComplete(mismatches), 350)
    } else {
      setMismatches((n) => n + 1)
      setBad({ l, r, n: Date.now() })
      sounds.soft()
      setTimeout(() => setBad((b) => (b && b.l === l && b.r === r ? null : b)), 320)
    }
  }

  const state = (side: 'l' | 'r', i: number): MatchState => {
    if (matched.includes(i)) return 'matched'
    if (bad && (side === 'l' ? bad.l : bad.r) === i) return 'mismatch'
    if (picked && picked.side === side && picked.i === i) return 'picked'
    return 'idle'
  }

  return (
    <div className="task-match">
      {task.pairs.map((p, row) => {
        const r = rightOrder[row]
        return (
          <div className="task-match__row" key={row}>
            <MatchTile key={`l${row}-${bad?.n ?? 0}`} label={p.left} state={state('l', row)} onClick={() => tap('l', row)} />
            <MatchTile key={`r${r}-${bad?.n ?? 0}`} label={task.pairs[r].right} state={state('r', r)} onClick={() => tap('r', r)} />
          </div>
        )
      })}
    </div>
  )
}

/** Deterministic shuffle so a task looks the same if the screen re-renders. */
function shuffle(arr: number[], seed: string) {
  let h = 0
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) | 0
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) | 0
    const j = Math.abs(h) % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  // Never leave every pair lined up straight across.
  if (a.every((v, i) => v === i) && a.length > 1) a.push(a.shift()!)
  return a
}
