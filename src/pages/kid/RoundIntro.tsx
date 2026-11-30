import { Kitsi } from '../../components/Mascot'
import { Button, SpeechBubble } from '../../components/ui'
import type { CrownStyle, Subject } from '../../domain/types'
import { speak } from '../../quiz/sounds'

interface Props {
  title: string
  subject: Subject
  taskCount: number
  practice: boolean
  crown: { flowers: number; style: CrownStyle }
  onStart: () => void
}

/** D2: short warm-up before the first task. */
export function RoundIntro({ title, subject, taskCount, practice, crown, onStart }: Props) {
  const line = practice ? "Let's try the tricky ones again" : `Let's learn about ${title}!`
  return (
    <div className="kid-center">
      <SpeechBubble big onSpeak={() => speak(line)}>{line}</SpeechBubble>
      <Kitsi pose="hello" size={170} subject={subject} crown={crown} />
      <div className="intro-dots" aria-label={`${taskCount} tasks`}>
        {Array.from({ length: taskCount }, (_, i) => <i key={i} />)}
      </div>
      <p className="t-body t-muted">{taskCount} tasks</p>
      <div className="kid-center__foot">
        <Button variant="green" block onClick={onStart} autoFocus>Let's go</Button>
      </div>
    </div>
  )
}
