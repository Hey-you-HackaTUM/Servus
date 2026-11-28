import { useState } from 'react'
import { ApiError, sendEntry } from '../api/client'
import type { EntryChallenge } from '../api/client'

const MAX_TEXT = 140

type Props = { challenge: EntryChallenge; label: string; placeholder: string; ideas?: string[] }

export function EntryForm({ challenge, label, placeholder, ideas }: Props) {
  const [text, setText] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState('')

  if (state === 'sent') {
    return (
      <div className="card card--ink thanks" role="status">
        <strong>Servus, got it!</strong>
        <p>A person takes a quick look. Then it shows up on the wall.</p>
        <button type="button" className="button" onClick={() => setState('idle')}>
          Write another one
        </button>
      </div>
    )
  }

  const submit = async (e: React.SyntheticEvent) => {
    e.preventDefault()
    setState('sending')
    setError('')
    try {
      await sendEntry(challenge, text)
      setText('')
      setState('sent')
    } catch (err) {
      setState('idle')
      setError(err instanceof ApiError && err.status === 429 ? 'That was quick! Try again in a minute.' : 'That didn’t work. Please try again.')
    }
  }

  return (
    <form className="entry-form" onSubmit={submit}>
      <label htmlFor="entry-text">{label}</label>
      <textarea id="entry-text" value={text} onChange={(e) => setText(e.target.value)} maxLength={MAX_TEXT} rows={3} placeholder={placeholder} />
      <small>
        {text.length}/{MAX_TEXT} · no names, please
      </small>
      {ideas && (
        <div className="ideas">
          {ideas.map((idea) => (
            <button key={idea} type="button" onClick={() => setText(idea)}>
              {idea}
            </button>
          ))}
        </div>
      )}
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button button--blue" disabled={text.trim().length < 3 || state === 'sending'}>
        Put it on the wall
      </button>
    </form>
  )
}
