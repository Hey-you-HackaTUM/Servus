import { useState } from 'react'
import { Icon } from '../../../../shared/ui/Icon'
import { Done } from '../../../../shared/ui/Done'

const ANSWER_MAX = 160
const ANSWER_MIN = 3

type Props = { question: string; shownOn: string }

/** A short answer to a question. In this mockup it stays in the browser. */
export function TextFlow({ question, shownOn }: Props) {
  const [text, setText] = useState('')
  const [done, setDone] = useState(false)
  if (done)
    return (
      <Done title="Thanks!" joyPoint>
        <p>A person checks it first. If it passes, it shows up on {shownOn}.</p>
      </Done>
    )
  return (
    <div className="c-form">
      {question && <h2 className="c-question">{question}</h2>}
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={ANSWER_MAX} rows={3} placeholder="Your answer…" />
      <div className="c-chips">
        <span>No names, please</span>
        <span>{ANSWER_MAX - text.length} characters left</span>
      </div>
      <button type="button" className="c-btn" disabled={text.trim().length < ANSWER_MIN} onClick={() => setDone(true)}>
        Send <Icon name="send" size={16} />
      </button>
    </div>
  )
}
