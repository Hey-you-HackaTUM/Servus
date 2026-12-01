import { useState } from 'react'
import type { FormEvent } from 'react'
import { useSendCompliment } from '../../../api/generated/challenges/challenges'
import type { ApiError } from '../../../api/http'
import { useCheckNotes } from '../../moderation/hooks/useCheckNotes'
import { Icon } from '../../../shared/ui/Icon'
import { Done } from '../../../shared/ui/Done'
import { FlowFailure } from '../../../shared/ui/FlowFailure'
import { ToOverview } from '../../challenges/components/ToOverview'

const MAX_COMPLIMENT = 160
const MIN_COMPLIMENT = 3

/** The compliment board: a short text that passes moderation before it shows up on the wall. */
export function ComplimentFlow() {
  const [text, setText] = useState('')
  const send = useSendCompliment<ApiError>()
  const notes = useCheckNotes()

  if (send.isSuccess)
    return (
      <Done title="Thanks!">
        <p>{notes.after} If it passes, it shows up on the big screen.</p>
        <ToOverview
          scene="kind"
          sent
          stayLabel="Write another one"
          onStay={() => {
            setText('')
            send.reset()
          }}
        />
      </Done>
    )
  const submit = (e: FormEvent) => {
    e.preventDefault()
    send.mutate({ data: { text } })
  }
  return (
    <form className="c-form" onSubmit={submit}>
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={MAX_COMPLIMENT} rows={3} placeholder="e.g. the people, the food, the 3 AM energy…" aria-label="What you love about hackaTUM" />
      <div className="c-chips">
        <span>No names, please</span>
        <span>{MAX_COMPLIMENT - text.length} characters left</span>
        <span>{notes.chip}</span>
      </div>
      <button type="submit" className="c-btn" disabled={text.trim().length < MIN_COMPLIMENT || send.isPending}>
        {send.isPending ? 'Sending…' : 'Send'} <Icon name="send" size={16} />
      </button>
      <FlowFailure error={send.error} />
    </form>
  )
}
