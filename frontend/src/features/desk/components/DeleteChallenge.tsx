import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useDeleteChallenge } from '../../../api/generated/admin/admin'
import type { ChallengeResponse } from '../../../api/generated/model'
import { TRY_AGAIN } from '../../../shared/lib/messages'

/** Deleting a challenge takes everything people did in it along, so the team types its address to confirm. */
export function DeleteChallenge({ challenge }: { challenge: Pick<ChallengeResponse, 'slug' | 'title'> }) {
  const client = useQueryClient()
  const navigate = useNavigate()
  const [typed, setTyped] = useState<string | null>(null) // null: not asked yet
  const remove = useDeleteChallenge({
    mutation: {
      onSuccess: () => {
        navigate('/')
        return client.invalidateQueries()
      },
    },
  })

  return (
    <section className="danger" aria-label="Delete this challenge">
      <h3>Delete this challenge</h3>
      <p>
        “{challenge.title}” goes for good, with everything people did in it: what they counted, sent, voted and uploaded, and its stickers. To stop it for
        a while, pause it instead.
      </p>
      {typed === null ? (
        <button type="button" className="btn btn-ghost btn-small" onClick={() => setTyped('')}>
          Delete…
        </button>
      ) : (
        <form
          className="danger-confirm"
          onSubmit={(event) => {
            event.preventDefault()
            remove.mutate({ slug: challenge.slug })
          }}
        >
          <label className="field">
            <span>
              Type its address <b>{challenge.slug}</b> to confirm
            </span>
            <input value={typed} autoFocus autoComplete="off" onChange={(event) => setTyped(event.target.value)} />
          </label>
          <button type="submit" className="btn btn-danger btn-small" disabled={typed !== challenge.slug || remove.isPending}>
            Delete for good
          </button>
          <button type="button" className="btn btn-quiet btn-small" onClick={() => setTyped(null)}>
            Cancel
          </button>
        </form>
      )}
      {remove.isError && (
        <p className="form-error" role="alert">
          {remove.error.detail || TRY_AGAIN}
        </p>
      )}
    </section>
  )
}
