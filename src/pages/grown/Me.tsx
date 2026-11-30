import { useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Icon, type IconName } from '../../components/Icon'
import { Button, Segmented, UsageMeter } from '../../components/ui'
import { FREE_PAGES, MAX_CHILDREN, store, useStoreVersion, type Settings } from '../../data/store'
import type { ChildProfile } from '../../domain/types'
import { isMuted, setMuted } from '../../quiz/sounds'
import { Sheet } from '../create/parts'
import { LockGuide } from '../welcome/LockGuide'
import { PinSetup } from '../welcome/PinSetup'
import { ChildForm, firstFreeAvatar, type ChildDraft } from './ChildForm'
import { ChildAvatar, ConfirmDialog, useToast } from './parts'
import { Toast } from '../../components/ui'
import '../welcome/welcome.css'

const quizLanguages = ['page', 'English', 'Croatian', 'German', 'Spanish', 'French', 'Italian']

/** G1: settings hub. Phone: the list, details open as pages. Desktop: list left, detail right. */
export function Me() {
  useStoreVersion()
  const { pathname } = useLocation()
  const atRoot = pathname === '/me' || pathname === '/me/'
  return (
    <div className={`page settings ${atRoot ? 'settings--root' : ''}`}>
      <Hub />
      <div className="settings__detail">
        {atRoot ? <ChildrenSettings /> : <Outlet />}
      </div>
    </div>
  )
}

function Hub() {
  const nav = useNavigate()
  const account = store.account()
  const settings = store.settings()
  const [sound, setSound] = useState(!isMuted())
  const [confirmOut, setConfirmOut] = useState(false)
  const kids = store.listChildren().length
  return (
    <div className="settings__hub">
      <header className="page__head"><h1>Me</h1></header>
      <section className="card">
        <div className="me-head">
          <span className="child-av me-av">{account.name[0]}</span>
          <div className="grow">
            <b>{account.name}</b>
            <span className="t-small t-muted">{account.email || 'Not signed in'}</span>
          </div>
          <span className="role-badge">{account.role === 'teacher' ? 'Teacher' : 'Parent'}</span>
        </div>
        <UsageMeter used={Math.min(store.pagesUsedThisMonth(), FREE_PAGES)} limit={FREE_PAGES} />
      </section>

      <Group>
        <Row to="/me/children" icon="user" label="Children" hint={`${kids} of ${MAX_CHILDREN}`} />
        {account.role === 'teacher' && <Row icon="library" label="Classes" soon />}
      </Group>
      <Group>
        <Row to="/me/kid-mode" icon="lock" label="Kid mode and safety" hint={settings.exitMethod === 'hold' ? 'Press and hold' : 'PIN'} />
      </Group>
      <Group>
        <Row icon="star" label="Plan and billing" hint="Free" soon />
        <Row icon="share" label="Invite a family" soon />
      </Group>
      <Group>
        <div className="setting"><span>Language of the app</span><span className="t-muted">English</span></div>
        <label className="setting">
          <span>Default quiz language<small>Quizzes are written in this language</small></span>
          <select className="setting__select" value={settings.quizLanguage} onChange={(e) => store.updateSettings({ quizLanguage: e.target.value })}>
            {quizLanguages.map((l) => <option key={l} value={l}>{l === 'page' ? 'Same as the page' : l}</option>)}
          </select>
        </label>
        <label className="setting">
          <span>Sound effects</span>
          <input type="checkbox" className="switch" checked={sound} onChange={(e) => (setSound(e.target.checked), setMuted(!e.target.checked))} />
        </label>
      </Group>
      <Group>
        <Row to="/me/privacy" icon="lock" label="Privacy and data" />
        <Row icon="flag" label="Help" soon />
      </Group>
      <Group>
        <div className="setting">
          <span>I use Camelingo as a</span>
          <Segmented
            options={[{ value: 'parent', label: 'Parent' }, { value: 'teacher', label: 'Teacher' }]}
            value={account.role}
            onChange={(role) => store.updateSession({ role })}
          />
        </div>
        <button className="setting setting--danger" onClick={() => setConfirmOut(true)}>Sign out</button>
      </Group>
      <Group>
        <Link className="setting" to="/design"><span>Design system<small>Preview only</small></span><Icon name="back" size={18} className="flip" /></Link>
        <button className="setting" onClick={() => (store.resetDemo(), nav('/'))}><span>Reset demo data<small>Preview only: back to the sample account</small></span><Icon name="refresh" size={18} /></button>
      </Group>

      {confirmOut && (
        <ConfirmDialog
          title="Sign out?"
          body="Saved quizzes stay in your account. You'll need your email to sign in again."
          confirm="Sign out"
          onCancel={() => setConfirmOut(false)}
          onConfirm={() => {
            store.signOut()
            nav('/welcome', { replace: true })
          }}
        />
      )}
    </div>
  )
}

const Group = ({ children }: { children: ReactNode }) => <section className="card list settings__group">{children}</section>

function Row({ to, icon, label, hint, soon }: { to?: string; icon: IconName; label: string; hint?: string; soon?: boolean }) {
  const body = (
    <>
      <Icon name={icon} size={20} className="setting__icon" />
      <span className="grow">{label}</span>
      {hint && <span className="t-small t-muted">{hint}</span>}
      {soon ? <span className="soon">soon</span> : <Icon name="back" size={18} className="flip t-muted" />}
    </>
  )
  if (!to || soon) return <div className="setting setting--row is-soon">{body}</div>
  return <NavLink to={to} className={({ isActive }) => `setting setting--row ${isActive ? 'on' : ''}`}>{body}</NavLink>
}

function DetailHead({ title }: { title: string }) {
  const nav = useNavigate()
  return (
    <header className="page__head">
      <button className="page__back settings__back" aria-label="Back to settings" onClick={() => nav('/me')}><Icon name="back" size={24} /></button>
      <h1>{title}</h1>
    </header>
  )
}

/** G2: children (up to 10). */
export function ChildrenSettings() {
  useStoreVersion()
  const children = store.listChildren()
  const [editing, setEditing] = useState<ChildProfile | 'new' | null>(null)
  const full = children.length >= MAX_CHILDREN
  return (
    <>
      <DetailHead title="Children" />
      <section className="card">
        <div className="card__head"><h3>Who plays</h3><span className="t-small t-muted">{children.length} of {MAX_CHILDREN}</span></div>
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
          {!children.length && <p className="t-body t-muted" style={{ padding: '8px 0' }}>No children yet. Add one so streaks, crowns and reports belong to them.</p>}
        </div>
        {full ? (
          <p className="limit-msg">You can have up to {MAX_CHILDREN} children.</p>
        ) : (
          <Button size="grownup" variant="ghost" icon="plus" onClick={() => setEditing('new')}>Add child</Button>
        )}
      </section>
      {editing && <ChildSheet child={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </>
  )
}

/** A7 add a child / G2 edit sheet. */
function ChildSheet({ child, onClose }: { child: ChildProfile | null; onClose: () => void }) {
  const taken = store.listChildren().filter((c) => c.id !== child?.id).map((c) => c.avatar)
  const [draft, setDraft] = useState<ChildDraft>({ nickname: child?.nickname ?? '', grade: child?.grade ?? '', avatar: child?.avatar ?? firstFreeAvatar(taken) })
  const [confirm, setConfirm] = useState<'reset' | 'remove' | null>(null)
  const [added, setAdded] = useState<string | null>(null)
  const count = store.listChildren().length
  const valid = draft.nickname.trim().length > 0

  const save = (another = false) => {
    if (!valid) return
    const v = { nickname: draft.nickname.trim(), grade: draft.grade || undefined, avatar: draft.avatar }
    if (child) store.updateChild(child.id, v)
    else store.addChild(v)
    if (another && count + 1 < MAX_CHILDREN) {
      setAdded(v.nickname)
      setDraft({ nickname: '', grade: '', avatar: firstFreeAvatar([...taken, draft.avatar]) })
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
          {!child && count + 1 < MAX_CHILDREN && <Button size="grownup" variant="ghost" disabled={!valid} onClick={() => save(true)}>Add another</Button>}
          <Button size="grownup" disabled={!valid} onClick={() => save()}>{child ? 'Save' : 'Add child'}</Button>
        </div>
      }
    >
      {added && <p className="warn-row" style={{ background: 'var(--green-l)', color: 'var(--green-d)' }}>Added {added}. Who else plays?</p>}
      <ChildForm value={draft} onChange={setDraft} taken={taken} autoFocus />
      {child && (
        <div className="row-gap" style={{ justifyContent: 'flex-start' }}>
          <Button size="compact" variant="ghost" icon="refresh" onClick={() => setConfirm('reset')}>Reset progress</Button>
          <Button size="compact" variant="ghost" icon="trash" onClick={() => setConfirm('remove')}>Remove child</Button>
        </div>
      )}
    </Sheet>
  )
}

function Toggle({ label, hint, k, disabled }: { label: string; hint?: string; k: keyof Settings; disabled?: boolean }) {
  const s = store.settings()
  return (
    <label className="setting">
      <span>{label}{hint && <small>{hint}</small>}</span>
      <input type="checkbox" className="switch" disabled={disabled} checked={!!s[k]} onChange={(e) => store.updateSettings({ [k]: e.target.checked })} />
    </label>
  )
}

/** G3: kid mode and safety. */
export function KidModeSettings() {
  useStoreVersion()
  const s = store.settings()
  const [changing, setChanging] = useState(false)
  const [lock, setLock] = useState(false)
  const [toast, setToast] = useToast()
  return (
    <>
      <DetailHead title="Kid mode and safety" />
      <Group>
        <div className="setting">
          <span>Leaving kid mode needs<small>{s.exitMethod === 'hold' ? 'A 3-second press. Easier, but older kids figure it out.' : 'Your 4-digit PIN'}</small></span>
          <Segmented options={[{ value: 'pin', label: 'PIN' }, { value: 'hold', label: 'Hold' }]} value={s.exitMethod} onChange={(exitMethod) => (exitMethod === 'pin' && !s.pin ? setChanging(true) : store.updateSettings({ exitMethod }))} />
        </div>
        <button className="setting setting--row" onClick={() => setChanging(true)}><span className="grow">{s.pin ? 'Change PIN' : 'Set a PIN'}</span><Icon name="back" size={18} className="flip t-muted" /></button>
        <button className="setting setting--row" onClick={() => setLock(true)}><span className="grow">Lock your phone for kids<small>Guided Access, app pinning, installing the app</small></span><Icon name="back" size={18} className="flip t-muted" /></button>
      </Group>
      <Group>
        <Toggle k="readAloudEasy" label="Read aloud on Easy" hint="Kitsi reads each task out loud by itself" />
        <Toggle k="showAnswer" label="Show the right answer after a mistake" />
        <Toggle k="bringBackMistakes" label="Bring back mistakes later" hint="A missed task comes back once at the end of the round" />
      </Group>
      <Group>
        <Toggle k="keepPhotos" label="Keep page photos" hint="Off: photos are deleted after 24 hours. Quizzes stay." />
        <Toggle k="weeklyEmail" label="Weekly report email" hint="Every Sunday, one email per child" />
      </Group>
      {changing && (
        <Sheet title={s.pin ? 'Change PIN' : 'Set a PIN'} onClose={() => setChanging(false)}>
          <PinSetup
            title="New grown-up PIN"
            onDone={(pin) => {
              store.updateSettings({ pin, exitMethod: 'pin' })
              setChanging(false)
              setToast({ text: 'PIN saved' })
            }}
          />
        </Sheet>
      )}
      {lock && (
        <Sheet title="Lock your phone for kids" onClose={() => setLock(false)}>
          <LockGuide />
        </Sheet>
      )}
      {toast && <div className="toast-wrap"><Toast>{toast.text}</Toast></div>}
    </>
  )
}

/** G7: privacy and data, in plain language. */
export function PrivacySettings() {
  const nav = useNavigate()
  const [confirm, setConfirm] = useState<'history' | 'account' | null>(null)
  const [typed, setTyped] = useState('')
  const [toast, setToast] = useToast()
  const download = () => {
    const blob = new Blob([JSON.stringify(store.exportData(), null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `camelingo-data-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  return (
    <>
      <DetailHead title="Privacy and data" />
      <section className="card">
        <div className="card__head"><h3>What we keep</h3></div>
        <ul className="plain">
          <li><Icon name="check" size={18} /> Your email, your quizzes, and each child's nickname, grade and scores.</li>
          <li><Icon name="check" size={18} /> Page photos are deleted after 24 hours, unless you choose to keep them.</li>
          <li><Icon name="check" size={18} /> Children don't have accounts, emails or photos. Use a nickname, not a full name.</li>
          <li><Icon name="check" size={18} /> Quizzes are written by Claude, an AI from Anthropic. Page photos and text go to it only to make the quiz and aren't used to train it.</li>
          <li><Icon name="check" size={18} /> No ads, and we don't sell data.</li>
        </ul>
        <div className="row-gap" style={{ justifyContent: 'flex-start' }}>
          <a className="link-btn" href="#/me/privacy">Privacy Policy</a>
          <a className="link-btn" href="#/me/privacy">Terms</a>
        </div>
      </section>
      <Group>
        <button className="setting setting--row" onClick={download}><Icon name="down" size={20} className="setting__icon" /><span className="grow">Download my data<small>Everything above, as a file</small></span></button>
        <button className="setting setting--row" onClick={() => setConfirm('history')}><Icon name="trash" size={20} className="setting__icon" /><span className="grow">Delete all play history<small>Scores, streaks and crowns. Quizzes stay.</small></span></button>
        <button className="setting setting--row setting--danger" onClick={() => setConfirm('account')}><Icon name="trash" size={20} className="setting__icon" /><span className="grow">Delete my account</span></button>
      </Group>
      {confirm === 'history' && (
        <ConfirmDialog
          title="Delete all play history?"
          body="Every child's scores, streaks and crowns are deleted. This can't be undone."
          confirm="Delete history"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            store.deletePlayHistory()
            setConfirm(null)
            setToast({ text: 'Play history deleted' })
          }}
        />
      )}
      {confirm === 'account' && (
        <Sheet
          title="Delete your account?"
          onClose={() => (setConfirm(null), setTyped(''))}
          footer={
            <div className="row-gap">
              <Button size="grownup" variant="ghost" onClick={() => (setConfirm(null), setTyped(''))}>Cancel</Button>
              <Button
                size="grownup"
                variant="coral"
                disabled={typed.trim().toLowerCase() !== 'delete'}
                onClick={() => {
                  store.deleteAccount()
                  nav('/welcome', { replace: true })
                }}
              >
                Delete account
              </Button>
            </div>
          }
        >
          <p className="t-body">Your quizzes, children and all their results are deleted for good. This can't be undone.</p>
          <label className="field">
            Type DELETE to confirm
            <input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="characters" />
          </label>
        </Sheet>
      )}
      {toast && <div className="toast-wrap"><Toast>{toast.text}</Toast></div>}
    </>
  )
}
