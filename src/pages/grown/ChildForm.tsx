import { Kitsi } from '../../components/Mascot'
import { avatarVariants } from '../../components/mascotArt'

export interface ChildDraft {
  nickname: string
  grade: string
  avatar: number
}

const grades = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6+']

/** A7 fields: nickname (not full name), grade, Kitsi colour. Used in onboarding and the Children settings. */
export function ChildForm({ value, onChange, taken, autoFocus }: { value: ChildDraft; onChange: (v: ChildDraft) => void; taken: number[]; autoFocus?: boolean }) {
  const set = (patch: Partial<ChildDraft>) => onChange({ ...value, ...patch })
  return (
    <>
      <div style={{ display: 'grid', placeItems: 'center' }}>
        <Kitsi pose="hello" size={96} hue={avatarVariants[value.avatar].hue} />
      </div>
      <label className="field">
        Nickname
        <input autoFocus={autoFocus} value={value.nickname} maxLength={20} onChange={(e) => set({ nickname: e.target.value })} placeholder="e.g. Mila" autoComplete="off" />
        <small>Nickname, not full name.</small>
      </label>
      <div className="field">
        Grade
        <div className="grades">
          {grades.map((g) => (
            <button key={g} type="button" className={`fchip ${value.grade === g ? 'on' : ''}`} aria-pressed={value.grade === g} onClick={() => set({ grade: value.grade === g ? '' : g })}>
              {g.replace('Grade ', '')}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        Kitsi colour
        <div className="avatars" role="radiogroup">
          {avatarVariants.map((v, i) => (
            <button key={i} type="button" role="radio" aria-checked={value.avatar === i} aria-label={`Colour ${i + 1}${taken.includes(i) ? ' (used)' : ''}`} className={value.avatar === i ? 'on' : ''} onClick={() => set({ avatar: i })}>
              <span className="child-av" style={{ width: 48, height: 48, boxShadow: `0 0 0 3px ${v.ring}`, background: `color-mix(in srgb, ${v.ring} 14%, white)`, opacity: taken.includes(i) && value.avatar !== i ? 0.45 : 1 }}>
                <Kitsi pose="happy" size={55} hue={v.hue} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

/** First colour no other child uses. */
// eslint-disable-next-line react-refresh/only-export-components
export const firstFreeAvatar = (taken: number[]) => Math.max(0, avatarVariants.findIndex((_, i) => !taken.includes(i)))
