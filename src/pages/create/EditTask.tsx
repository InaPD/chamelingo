import { useState } from 'react'
import { Icon } from '../../components/Icon'
import { Button } from '../../components/ui'
import type { Task } from '../../domain/types'
import { Sheet, taskTypeInfo } from './parts'
import { validateTask } from './validate'

/** C9: fix wording or answers. One form per task type, same frame. */
export function EditTaskSheet({ task, onClose, onSave }: { task: Task; onClose: () => void; onSave: (t: Task) => void }) {
  const [t, setT] = useState<Task>(() => structuredClone(task))
  const [tried, setTried] = useState(false)
  const errors = validateTask(t)
  const err = (k: string) => (tried && errors[k] ? <span className="field__err">{errors[k]}</span> : null)
  const save = () => {
    setTried(true)
    if (Object.keys(errors).length === 0) onSave(t)
  }
  const set = (patch: Partial<Task>) => setT({ ...t, ...patch } as Task)

  return (
    <Sheet
      title={`Edit: ${taskTypeInfo[t.type].name}`}
      onClose={onClose}
      footer={
        <div className="row-gap">
          <Button size="grownup" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button size="grownup" onClick={save}>Save</Button>
        </div>
      }
    >
      <label className="field">
        <span>{t.type === 'trueFalse' ? 'Statement' : 'Question'}</span>
        <textarea rows={2} value={t.prompt} onChange={(e) => set({ prompt: e.target.value })} />
        {err('prompt')}
      </label>

      {t.type === 'multipleChoice' && (
        <div className="field">
          <span>Options (tick the correct one)</span>
          {t.options.map((o, i) => (
            <div key={i} className="opt-row">
              <input type="radio" name="correct" checked={t.correctIndex === i} onChange={() => set({ correctIndex: i })} aria-label={`Option ${i + 1} is correct`} />
              <input value={o} onChange={(e) => set({ options: t.options.map((x, j) => (j === i ? e.target.value : x)) })} />
              {t.options.length > 3 && (
                <button aria-label="Remove option" onClick={() => set({ options: t.options.filter((_, j) => j !== i), correctIndex: t.correctIndex === i ? -1 : t.correctIndex > i ? t.correctIndex - 1 : t.correctIndex })}>
                  <Icon name="x" size={18} />
                </button>
              )}
            </div>
          ))}
          {t.options.length < 4 && <button className="link-btn" onClick={() => set({ options: [...t.options, ''] })}><Icon name="plus" size={16} /> Add option</button>}
          {err('options')}
          {err('correct')}
        </div>
      )}

      {t.type === 'trueFalse' && (
        <div className="field">
          <span>Answer</span>
          <div className="chip-pick">
            <button className={t.answer ? 'on' : ''} onClick={() => set({ answer: true })}>True</button>
            <button className={!t.answer ? 'on' : ''} onClick={() => set({ answer: false })}>False</button>
          </div>
        </div>
      )}

      {t.type === 'matchPairs' && (
        <div className="field">
          <span>Pairs</span>
          {t.pairs.map((p, i) => (
            <div key={i} className="opt-row">
              <input value={p.left} placeholder="Word" onChange={(e) => set({ pairs: t.pairs.map((x, j) => (j === i ? { ...x, left: e.target.value } : x)) })} />
              <span aria-hidden="true">→</span>
              <input value={p.right} placeholder="Meaning" onChange={(e) => set({ pairs: t.pairs.map((x, j) => (j === i ? { ...x, right: e.target.value } : x)) })} />
              {t.pairs.length > 3 && (
                <button aria-label="Remove pair" onClick={() => set({ pairs: t.pairs.filter((_, j) => j !== i) })}><Icon name="x" size={18} /></button>
              )}
            </div>
          ))}
          {t.pairs.length < 6 && <button className="link-btn" onClick={() => set({ pairs: [...t.pairs, { left: '', right: '' }] })}><Icon name="plus" size={16} /> Add pair</button>}
          {err('pairs')}
        </div>
      )}

      {t.type === 'fillBlank' && (
        <>
          <label className="field">
            <span>Sentence (use ___ for the blank)</span>
            <textarea rows={2} value={t.sentence} onChange={(e) => set({ sentence: e.target.value })} />
            {err('sentence')}
          </label>
          <label className="field">
            <span>Answer</span>
            <input value={t.answer} onChange={(e) => set({ answer: e.target.value })} />
            {err('answer')}
          </label>
          <label className="field">
            <span>Word bank (comma separated, include the answer)</span>
            <input value={t.wordBank.join(', ')} onChange={(e) => set({ wordBank: e.target.value.split(',').map((w) => w.trim()) })} />
            {err('wordBank')}
          </label>
        </>
      )}

      <label className="field">
        <span>Explanation (shown when the answer is wrong)</span>
        <textarea rows={2} value={t.explanation ?? ''} onChange={(e) => set({ explanation: e.target.value })} />
      </label>
    </Sheet>
  )
}
