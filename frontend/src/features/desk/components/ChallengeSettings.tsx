import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useUpdateChallenge } from '../../../api/generated/admin/admin'
import type { ChallengeResponse } from '../../../api/generated/model'
import { TRY_AGAIN } from '../../../shared/lib/messages'
import { draftOf } from '../lib/challengeDraft'
import type { ChallengeDraft } from '../lib/challengeDraft'
import { DESK_TYPES } from '../lib/deskTypes'
import { ChallengeFields } from './ChallengeFields'
import { DeleteChallenge } from './DeleteChallenge'

/** Change a challenge's texts, design and settings, or delete it. Its address and type never change. */
export function ChallengeSettings({ challenge }: { challenge: ChallengeResponse }) {
  const client = useQueryClient()
  const [draft, setDraft] = useState<ChallengeDraft | null>(null) // null: nothing changed
  const [problem, setProblem] = useState<string | null>(null)
  const save = useUpdateChallenge({
    mutation: {
      onSuccess: () => {
        setDraft(null)
        return client.invalidateQueries()
      },
    },
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (draft === null) return
    const found = DESK_TYPES[challenge.type]?.problem?.(draft.settings) ?? null
    setProblem(found)
    if (found === null) save.mutate({ slug: challenge.slug, data: draft })
  }
  const failure = problem ?? (save.isError ? save.error.detail || TRY_AGAIN : null)

  return (
    <div className="work-body work-body--form">
      <form className="settings-form" onSubmit={submit}>
        <ChallengeFields type={challenge.type} draft={draft ?? draftOf(challenge)} onChange={setDraft} />
        <div className="settings-foot">
          <span className="unsaved">{draft === null ? 'All changes saved' : 'Unsaved changes'}</span>
          {draft !== null && (
            <button type="button" className="btn btn-quiet" onClick={() => setDraft(null)}>
              Discard
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={draft === null || save.isPending}>
            Save changes
          </button>
        </div>
        {failure && (
          <p className="form-error" role="alert">
            {failure}
          </p>
        )}
      </form>
      <DeleteChallenge challenge={challenge} />
    </div>
  )
}
