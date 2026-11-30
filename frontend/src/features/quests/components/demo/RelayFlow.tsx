import { useState } from 'react'
import { Icon } from '../../../../shared/ui/Icon'
import { Done } from '../../../../shared/ui/Done'

const NOTE_MAX = 140
const NOTE_MIN = 3

/** Read the note the last person left, then leave one for the next person. */
export function RelayFlow({ inbox }: { inbox: string }) {
  const [step, setStep] = useState<'read' | 'write' | 'done'>('read')
  const [text, setText] = useState('')

  if (step === 'done')
    return (
      <Done title="Passed on!" joyPoint>
        <p>The next person who scans here gets your message.</p>
      </Done>
    )

  return (
    <div className="c-form">
      <figure className="c-note">
        <span className="c-note-label">The last person here left you this</span>
        <blockquote>“{inbox || 'Servus! You are the first one here. Leave a note for the next person.'}”</blockquote>
      </figure>
      {step === 'read' ? (
        <button type="button" className="c-btn" onClick={() => setStep('write')}>
          Leave one for the next person
        </button>
      ) : (
        <>
          <textarea
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={NOTE_MAX}
            rows={3}
            placeholder="Something nice for a stranger…"
          />
          <button type="button" className="c-btn" disabled={text.trim().length < NOTE_MIN} onClick={() => setStep('done')}>
            Pass it on <Icon name="relay" size={16} />
          </button>
        </>
      )}
    </div>
  )
}
