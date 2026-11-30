import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Kitsi, TeamMascotImg, type KitsiPose } from '../components/Mascot'
import {
  BlankSlot, Button, Chip, EmptyState, FeedbackSheet, KitsiAsks, MatchTile, OptionTile, PinPad,
  ProgressBar, Segmented, StarRow, Stepper, StreakPill, Toast, UsageMeter, WordChip, XpPill,
} from '../components/ui'
import './design-system.css'

const colours = [
  ['grape', '#7C4DFF', '#5A2FD6', '#EFE8FF', 'Primary, selected, Team 1'],
  ['green', '#2DBE60', '#1E9A4A', '#DDF7E6', 'Correct, progress'],
  ['coral', '#FF5A5F', '#D93C42', '#FFE5E5', 'Wrong (gently), destructive'],
  ['sun', '#FFC531', '#E0A800', '#FFF3CF', 'Stars, XP, streaks, rewards'],
  ['sky', '#3BA9FF', '#1E86D9', '#E1F1FF', 'Info, hints, read-aloud, Team 2'],
] as const

const neutrals = [
  ['cream', '#FFF9F0', 'Background'],
  ['ink', '#2B2D42', 'Body text'],
  ['muted', '#8A8CA0', 'Secondary text'],
  ['line', '#ECE6DA', 'Borders'],
  ['sand', '#EFE9DD', 'Tracks, used slots'],
  ['stage', '#2A1F66', 'Class mode'],
  ['camera', '#17182A', 'Camera'],
] as const

const type = [
  ['display', '30 / 900', 't-display', 'Round complete!'],
  ['title-xl', '24 / 900', 't-title-xl', 'Great job!'],
  ['title', '20 / 900', 't-title', 'Pick your tasks'],
  ['question', '18.5 / 800', 't-question', 'What makes water rise up into the sky?'],
  ['option', '17 / 800', 't-option', 'Heat from the sun'],
  ['body', '15.5 / 700', 't-body', 'Kitsi found 3 topics on this page.'],
  ['small', '13 / 700', 't-small', '17 of 30 free pages this month'],
  ['label', '13 / 900 caps', 't-label', 'Task types'],
] as const

const poses: KitsiPose[] = ['neutral', 'snap', 'happy', 'oops', 'hello', 'reading', 'celebrating', 'sleepy', 'pointing', 'guard']

export function DesignSystem() {
  const [count, setCount] = useState(3)
  const [seg, setSeg] = useState<'kid' | 'class'>('kid')
  const [diff, setDiff] = useState<'easy' | 'medium' | 'hard'>('medium')
  const [pin, setPin] = useState('')
  const [pinErr, setPinErr] = useState(false)

  const onPin = (k: string) => {
    if (k === '⌫') return setPin((p) => p.slice(0, -1))
    const next = (pin + k).slice(0, 4)
    setPin(next)
    if (next.length === 4) {
      setPinErr(next !== '1234')
      setTimeout(() => setPin(''), 500)
    }
  }

  return (
    <div className="ds">
      <header className="ds-head">
        <Kitsi pose="happy" size={84} />
        <div>
          <h1>
            Camelingo <span>design system</span>
          </h1>
          <p>Phase 0 · tokens, components and Kitsi, built from the approved mockups.</p>
        </div>
        <Link to="/play" className="ds-cta">
          <Button size="grownup" icon="sparkles">Play a round</Button>
        </Link>
      </header>

      <Section title="Colour" note="Bottom-edge shade makes the chunky 3D look. White text only on the strong colours; ink text on sun and tints.">
        <div className="ds-colours">
          {colours.map(([name, base, dark, light, use]) => (
            <div className="ds-colour" key={name}>
              <div className="ds-colour__swatches">
                <span style={{ background: base, boxShadow: `0 6px 0 ${dark}` }} />
                <span style={{ background: light }} />
              </div>
              <b>{name}</b>
              <small>{base} · {dark} · {light}</small>
              <small>{use}</small>
            </div>
          ))}
        </div>
        <div className="ds-neutrals">
          {neutrals.map(([name, hex, use]) => (
            <div key={name}>
              <span style={{ background: hex }} />
              <b>{name}</b>
              <small>{hex}</small>
              <small>{use}</small>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Type" note="Nunito 600 to 900. Kid screens never go below 16 px.">
        <div className="ds-type">
          {type.map(([name, spec, cls, sample]) => (
            <div key={name}>
              <code>{name}</code>
              <small>{spec}</small>
              <span className={cls}>{sample}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Chunky buttons" note="Press one: it drops 4 px and loses its edge. 56 kid / 48 grown-up / 40 compact.">
        <Row>
          <Button>Check</Button>
          <Button variant="green">Continue</Button>
          <Button variant="coral">Got it</Button>
          <Button variant="ghost">Done</Button>
          <Button variant="off">Check</Button>
        </Row>
        <Row>
          <Button size="grownup" icon="camera">Snap a page</Button>
          <Button size="grownup" variant="ghost">Cancel</Button>
          <Button size="compact" icon="plus">Add page</Button>
          <Button size="compact" variant="ghost" icon="sparkles">Make more</Button>
        </Row>
      </Section>

      <Section title="Option tiles" note="Default, selected, correct, wrong, revealed correct, disabled. Tap the top one.">
        <div className="ds-col">
          <ToggleOption />
          <OptionTile keyBadge="B" label="Heat from the sun" state="selected" />
          <OptionTile keyBadge="C" label="Heat from the sun" state="correct" />
          <OptionTile keyBadge="D" label="The moon" state="wrong" />
          <OptionTile keyBadge="B" label="Heat from the sun" state="revealed" />
          <OptionTile keyBadge="A" label="Rain" state="disabled" />
        </div>
        <div className="ds-tf">
          <OptionTile className="tf" label={<><Icon name="check" size={28} /> True</>} />
          <OptionTile className="tf" label={<><Icon name="x" size={28} /> False</>} state="selected" />
        </div>
      </Section>

      <Section title="Match the pairs, fill in the blank" note="Tap a match tile to see the mismatch shake.">
        <div className="ds-match">
          <MatchTile label="Evaporation" state="matched" />
          <MatchTile label="Water turns into vapour" state="matched" />
          <MatchTile label="Condensation" state="picked" />
          <ShakeTile />
        </div>
        <div className="ds-sentence t-question">
          The sun heats water and it turns into <BlankSlot value="vapour" />. Clouds form when it <BlankSlot />.
        </div>
        <Row>
          <BlankSlot value="cools" state="correct" />
          <BlankSlot value="melts" state="wrong" />
          <WordChip word="cools" />
          <WordChip word="vapour" used />
          <WordChip word="freezes" />
        </Row>
      </Section>

      <Section title="Progress, pills, chips, stars">
        <div className="ds-col">
          <ProgressBar value={0.45} />
          <Row>
            <StreakPill days={4} />
            <XpPill xp={10} />
            <Chip>Science</Chip>
            <Chip tone="grade">Grade 3</Chip>
            <Chip tone="topic">Evaporation</Chip>
            <Chip tone="suggested">Suggested</Chip>
          </Row>
          <Row>
            <StarRow stars={3} />
            <StarRow stars={1} size={32} />
          </Row>
        </div>
      </Section>

      <Section title="Controls" note="Stepper range 1 to 10; segmented for mode and difficulty.">
        <Row>
          <Stepper value={count} min={0} onChange={setCount} />
          <Segmented value={seg} onChange={setSeg} options={[{ value: 'kid', label: 'Kid mode' }, { value: 'class', label: 'Class game' }]} />
          <Segmented value={diff} onChange={setDiff} options={[{ value: 'easy', label: 'Easy' }, { value: 'medium', label: 'Medium' }, { value: 'hard', label: 'Hard' }]} />
        </Row>
      </Section>

      <Section title="Kitsi asks" note="Kitsi + speech bubble with the read-aloud button (press it: uses the device voice).">
        <KitsiAsks onSpeak={() => speechSynthesis.speak(new SpeechSynthesisUtterance('What makes water rise up into the sky?'))}>
          What makes water rise up into the sky?
        </KitsiAsks>
      </Section>

      <Section title="Feedback sheets">
        <div className="ds-sheets">
          <FeedbackSheet inline kind="correct" title="Great job!" message="The sun heats water and it rises as vapour." xp={10} buttonLabel="Continue" />
          <FeedbackSheet inline kind="oops" title="Almost!" message={<>The answer is <b>evaporation</b>. We'll try this one again later.</>} buttonLabel="Got it" />
        </div>
      </Section>

      <Section title="Kitsi poses" note="4 poses have art. Faded ones are labelled placeholders until the art is drawn. Colour follows the subject; rainbow for a perfect round.">
        <div className="ds-poses">
          {poses.map((p) => (
            <figure key={p}>
              <Kitsi pose={p} size={110} showMissing />
              <figcaption>{p}</figcaption>
            </figure>
          ))}
        </div>
        <div className="ds-poses">
          {(['science', 'maths', 'language', 'history', 'other', 'rainbow'] as const).map((s) => (
            <figure key={s}>
              <Kitsi pose="happy" size={90} subject={s} />
              <figcaption>{s}</figcaption>
            </figure>
          ))}
        </div>
        <div className="ds-poses">
          {(['mirabel', 'tilda', 'shelby', 'percy'] as const).map((m, i) => (
            <figure key={m}>
              <span className={`ds-team ds-team--${i}`}>
                <TeamMascotImg name={m} size={90} />
              </span>
              <figcaption>Team {i + 1}: {m}</figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section title="Grown-up pieces">
        <div className="ds-grown">
          <div className="ds-card">
            <UsageMeter used={17} limit={30} />
          </div>
          <div className="ds-card">
            <EmptyState title="Nothing here yet" help="Snap a textbook page and Kitsi makes a quiz." action={<Button size="grownup" icon="camera">Snap a page</Button>} />
          </div>
          <div>
            <Toast onUndo={() => {}}>Set deleted</Toast>
          </div>
        </div>
      </Section>

      <Section title="Parent gate PIN pad" note="Calmer and adult on purpose. Demo PIN is 1234; anything else shakes.">
        <div className="ds-card ds-pin">
          <Kitsi pose="guard" size={64} />
          <b>Grown-ups only</b>
          <small className="t-muted">Enter your PIN to leave kid mode</small>
          <PinPad length={pin.length} error={pinErr} onKey={onPin} />
        </div>
      </Section>
    </div>
  )
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="ds-section">
      <h2>{title}</h2>
      {note && <p className="ds-note">{note}</p>}
      {children}
    </section>
  )
}

function Row({ children }: { children: ReactNode }) {
  return <div className="ds-row">{children}</div>
}

function ToggleOption() {
  const [on, setOn] = useState(false)
  return <OptionTile keyBadge="A" label="The wind" state={on ? 'selected' : 'default'} onClick={() => setOn(!on)} />
}

function ShakeTile() {
  const [n, setN] = useState(0)
  return (
    <span key={n} style={{ display: 'contents' }}>
      <MatchTile label="Tap me" state={n ? 'mismatch' : 'idle'} onClick={() => setN(n + 1)} />
    </span>
  )
}
