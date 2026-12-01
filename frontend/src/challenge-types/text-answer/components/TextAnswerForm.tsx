import { useState } from 'react'
import type { FormEvent } from 'react'
import { useSubmitAnswer } from '../../../api/generated/text-answer/text-answer'
import { submitAnswerBodyTextMax, submitAnswerBodyTextMin } from '../../../api/generated/text-answer/text-answer.zod'
import { ToResults } from '../../../features/challenges/components/ToResults'
import { useCheckNotes } from '../../../features/moderation/hooks/useCheckNotes'
import { Done } from '../../../shared/ui/Done'
import { FlowFailure } from '../../../shared/ui/FlowFailure'
import { Icon } from '../../../shared/ui/Icon'

type Props = {
  slug: string
  label: string // what is asked, for people who cannot see the field
  placeholder: string
  again: string // on the button that stays for another answer
}

/** A short text that is reviewed before anyone else sees it. The designs bring the words. */
export function TextAnswerForm({ slug, label, placeholder, again }: Props) {
  const [text, setText] = useState('')
  const send = useSubmitAnswer()
  const notes = useCheckNotes(slug)

  if (send.isSuccess)
    return (
      <Done title="Thanks!">
        <p>{notes.after} If it passes, it shows up on the big screen.</p>
        <ToResults
          slug={slug}
          sent
          stayLabel={again}
          onStay={() => {
            setText('')
            send.reset()
          }}
        />
      </Done>
    )
  const submit = (event: FormEvent) => {
    event.preventDefault()
    send.mutate({ slug, data: { text } })
  }
  return (
    <form className="c-form" onSubmit={submit}>
      <textarea value={text} onChange={(event) => setText(event.target.value)} maxLength={submitAnswerBodyTextMax} rows={3} placeholder={placeholder} aria-label={label} />
      <div className="c-chips">
        <span>No names, please</span>
        <span>{submitAnswerBodyTextMax - text.length} characters left</span>
        <span>{notes.chip}</span>
      </div>
      <button type="submit" className="c-btn" disabled={text.trim().length < submitAnswerBodyTextMin || send.isPending}>
        {send.isPending ? 'Sending…' : 'Send'} <Icon name="send" size={16} />
      </button>
      <FlowFailure error={send.error} />
    </form>
  )
}
