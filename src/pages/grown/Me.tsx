import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Kitsi } from '../../components/Mascot'
import { avatarVariants } from '../../components/mascotArt'
import { Button, UsageMeter } from '../../components/ui'
import { FREE_PAGES, MAX_CHILDREN, store, useStoreVersion } from '../../data/store'
import type { ChildProfile } from '../../domain/types'
import { isMuted, setMuted } from '../../quiz/sounds'
import { Sheet } from '../create/parts'
import { ChildAvatar, ConfirmDialog } from './parts'

const grades = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6+']

/** Account + G2 Children (up to 10) + settings. */
export function Me() {
  useStoreVersion()
  const account = store.account()
  const children = store.listChildren()
  const [editing, setEditing] = useState<ChildProfile | 'new' | null>(null)
  const [sound, setSound] = useState(!isMuted())
  const full = children.length >= MAX_CHILDREN

  return (
    <div className="page">
      <header className="page__head"><h1>Me</h1></header>
      <div className="cols cols--even">
        <div className="col">
          <section className="card">
            <div className="card__head"><h3>Children</h3><span className="t-small t-muted">{children.length} of {MAX_CHILDREN}</span></div>
            <div className="list">
              {children.map((c) => (
                <button key={c.id} className="kidrow" onClick={() => setEditing(c)}>
                  <ChildAvatar child={c} size={44} />
                  <span className="kidrow__txt">
                    <b>{c.nickname}</b>
                    <small>{c.grade ?? 'No grade'} · {c.roundsFinished} rounds</small>
                  </span>
                  <span className="kid-chip__streak"><Icon name="flame" size={18} />{c.streakDays}</span>
                  <Icon name="edit" size={18} className="t-muted" />
                </button>
              ))}
            </div>
            {full ? (
              <p className="limit-msg">You can have up to {MAX_CHILDREN} children.</p>
            ) : (
              <Button size="grownup" variant="ghost" icon="plus" onClick={() => setEditing('new')}>Add child</Button>
            )}
          </section>
        </div>
        <div className="col">
          <section className="card">
            <div className="me-head">
              <span className="child-av" style={{ width: 48, height: 48, background: 'var(--grape-l)', color: 'var(--grape-d)', fontWeight: 900, fontSize: 20 }}>{account.name[0]}</span>
              <div><b>{account.name}</b><span className="t-small t-muted">Free plan</span></div>
            </div>
            <div id="upgrade"><UsageMeter used={Math.min(store.pagesUsedThisMonth(), FREE_PAGES)} limit={FREE_PAGES} /></div>
          </section>
          <section className="card">
            <div className="card__head"><h3>Settings</h3></div>
            <div className="list">
              <label className="setting">
                <span>Sounds in kid mode<small>Kitsi's cheers and the read-aloud chime</small></span>
                <input type="checkbox" className="switch" checked={sound} onChange={(e) => (setSound(e.target.checked), setMuted(!e.target.checked))} />
              </label>
              <div className="setting"><span>Parent PIN<small>Demo PIN is 1234</small></span></div>
              <Link className="setting" to="/design"><span>Design system<small>Colours, components, Kitsi poses</small></span><Icon name="back" size={18} className="flip" /></Link>
              <button
                className="setting"
                onClick={() => {
                  store.resetDemo()
                  location.reload()
                }}
              >
                <span>Reset demo data<small>Children, sets and play history</small></span>
                <Icon name="refresh" size={18} />
              </button>
            </div>
          </section>
        </div>
      </div>
      {editing && <ChildSheet child={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  )
}

/** A7 add a child / G2 edit sheet. */
function ChildSheet({ child, onClose }: { child: ChildProfile | null; onClose: () => void }) {
  const taken = store.listChildren().filter((c) => c.id !== child?.id).map((c) => c.avatar)
  const firstFree = avatarVariants.findIndex((_, i) => !taken.includes(i))
  const [nickname, setNickname] = useState(child?.nickname ?? '')
  const [grade, setGrade] = useState(child?.grade ?? '')
  const [avatar, setAvatar] = useState(child?.avatar ?? Math.max(0, firstFree))
  const [confirm, setConfirm] = useState<'reset' | 'remove' | null>(null)
  const [added, setAdded] = useState<string | null>(null)
  const count = store.listChildren().length
  const valid = nickname.trim().length > 0

  const save = (another = false) => {
    if (!valid) return
    if (child) store.updateChild(child.id, { nickname: nickname.trim(), grade: grade || undefined, avatar })
    else store.addChild({ nickname: nickname.trim(), grade: grade || undefined, avatar })
    if (another && count + 1 < MAX_CHILDREN) {
      setAdded(nickname.trim())
      setNickname('')
      setGrade('')
      const nowTaken = [...taken, avatar]
      setAvatar(Math.max(0, avatarVariants.findIndex((_, i) => !nowTaken.includes(i))))
    } else onClose()
  }

  if (confirm && child) {
    return (
      <ConfirmDialog
        title={confirm === 'reset' ? `Reset ${child.nickname}'s progress?` : `Remove ${child.nickname}?`}
        body={confirm === 'reset' ? 'Streak, crown flowers and play history start again. Sets stay.' : 'Their streak, crown, results and reports are deleted. Sets stay in your library.'}
        confirm={confirm === 'reset' ? 'Reset' : 'Remove'}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm === 'reset') store.resetChildProgress(child.id)
          else store.removeChild(child.id)
          onClose()
        }}
      />
    )
  }

  return (
    <Sheet
      title={child ? `Edit ${child.nickname}` : 'Who will play?'}
      onClose={onClose}
      footer={
        <div className="row-gap">
          {!child && count + 1 < MAX_CHILDREN && <Button size="grownup" variant="ghost" disabled={!valid} onClick={() => save(true)}>Add another child</Button>}
          <Button size="grownup" disabled={!valid} onClick={() => save()}>{child ? 'Save' : 'Add child'}</Button>
        </div>
      }
    >
      {added && <p className="warn-row" style={{ background: 'var(--green-l)', color: 'var(--green-d)' }}>Added {added}. Who else plays?</p>}
      <div style={{ display: 'grid', placeItems: 'center' }}>
        <Kitsi pose="hello" size={96} hue={avatarVariants[avatar].hue} />
      </div>
      <label className="field">
        Nickname
        <input autoFocus value={nickname} maxLength={20} onChange={(e) => setNickname(e.target.value)} placeholder="e.g. Mila" />
        <small>Nickname, not full name.</small>
      </label>
      <div className="field">
        Grade
        <div className="grades">
          {grades.map((g) => (
            <button key={g} className={`fchip ${grade === g ? 'on' : ''}`} aria-pressed={grade === g} onClick={() => setGrade(grade === g ? '' : g)}>{g.replace('Grade ', '')}</button>
          ))}
        </div>
      </div>
      <div className="field">
        Kitsi colour
        <div className="avatars" role="radiogroup">
          {avatarVariants.map((v, i) => (
            <button key={i} role="radio" aria-checked={avatar === i} aria-label={`Colour ${i + 1}${taken.includes(i) ? ' (used)' : ''}`} className={avatar === i ? 'on' : ''} onClick={() => setAvatar(i)}>
              <span className="child-av" style={{ width: 48, height: 48, boxShadow: `0 0 0 3px ${v.ring}`, background: `color-mix(in srgb, ${v.ring} 14%, white)`, opacity: taken.includes(i) && avatar !== i ? 0.45 : 1 }}>
                <Kitsi pose="happy" size={55} hue={v.hue} />
              </span>
            </button>
          ))}
        </div>
      </div>
      {child && (
        <div className="row-gap" style={{ justifyContent: 'flex-start' }}>
          <Button size="compact" variant="ghost" icon="refresh" onClick={() => setConfirm('reset')}>Reset progress</Button>
          <Button size="compact" variant="ghost" icon="trash" className="link-btn--coral" onClick={() => setConfirm('remove')}>Remove child</Button>
        </div>
      )}
      {!child && count === 0 && <button className="link-btn" onClick={onClose}>Skip for now</button>}
    </Sheet>
  )
}
