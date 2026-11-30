import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui'
import type { QuizSet, Round } from '../../domain/types'
import { timeAgo } from '../../data/progress'
import { Menu, SetCover } from './parts'

export interface SetMenuActions {
  onRename?: () => void
  onDuplicate?: () => void
  onDelete?: () => void
}

/** One saved set: a row on phones, a cover card in desktop grids. */
export function SetCard({ set, rounds, actions, greyed, hasMistakes }: { set: QuizSet; rounds: Round[]; actions?: SetMenuActions; greyed?: boolean; hasMistakes?: boolean }) {
  const nav = useNavigate()
  const played = rounds.filter((r) => r.setId === set.id)
  const meta = `${set.tasks.length} tasks · ${played.length ? `played ${timeAgo(played[0].startedAt)}` : 'not played yet'}`
  const open = () => nav(`/sets/${set.id}`)
  const play = () => nav(`/create/ready/${set.id}`)
  const menu = actions && (
    <Menu
      items={[
        { label: 'Play', onClick: play },
        ...(actions.onRename ? [{ label: 'Rename', onClick: actions.onRename }] : []),
        ...(actions.onDuplicate ? [{ label: 'Duplicate', onClick: actions.onDuplicate }] : []),
        { label: 'Print (soon)', onClick: () => {}, disabled: true },
        ...(actions.onDelete ? [{ label: 'Delete', onClick: actions.onDelete, danger: true }] : []),
      ]}
    />
  )
  return (
    <>
      <div className={`setrow ${greyed ? 'greyed' : ''}`} role="link" tabIndex={0} onClick={open} onKeyDown={(e) => e.key === 'Enter' && open()}>
        <SetCover set={set} size="sm" />
        <div className="setrow__txt">
          <b>{set.title}</b>
          <small>{meta}</small>
        </div>
        {hasMistakes && <span className="setrow__flag">Mistakes</span>}
        {menu}
      </div>
      <div className={`setcard ${greyed ? 'greyed' : ''}`} role="link" tabIndex={0} onClick={open} onKeyDown={(e) => e.key === 'Enter' && open()}>
        <SetCover set={set} size="md" />
        <div className="setcard__body">
          <div className="grow">
            <b>{set.title}</b>
            <small>{meta}</small>
          </div>
          {hasMistakes && <span className="setrow__flag">Mistakes</span>}
          {menu}
        </div>
        {!actions && (
          <div className="setcard__quick" onClick={(e) => e.stopPropagation()}>
            <Button size="compact" variant="ghost" icon="star" onClick={play}>Play</Button>
          </div>
        )}
      </div>
    </>
  )
}
