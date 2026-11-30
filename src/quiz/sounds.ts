/**
 * Tiny synthesized sounds so the prototype has feedback without audio files.
 * Replace with designed sound files later. Never a buzzer for wrong answers.
 */
let ctx: AudioContext | null = null
let muted = false
try {
  muted = localStorage.getItem('camelingo.muted') === '1'
} catch {
  /* ignore */
}

export function setMuted(m: boolean) {
  muted = m
  try {
    localStorage.setItem('camelingo.muted', m ? '1' : '0')
  } catch {
    /* ignore */
  }
}
export const isMuted = () => muted

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.15) {
  if (muted) return
  try {
    ctx ??= new AudioContext()
    const t = ctx.currentTime + start
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.value = freq
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(ctx.destination)
    o.start(t)
    o.stop(t + dur + 0.05)
  } catch {
    /* audio unavailable */
  }
}

export const sounds = {
  pop: () => tone(660, 0, 0.08, 'triangle', 0.08),
  chime: () => {
    tone(784, 0, 0.18)
    tone(1175, 0.09, 0.3)
  },
  soft: () => tone(247, 0, 0.35, 'sine', 0.1),
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.35, 'triangle', 0.12)),
}

export function speak(text: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(text))
}
