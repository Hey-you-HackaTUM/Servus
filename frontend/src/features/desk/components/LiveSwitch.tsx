import { useQueryClient } from '@tanstack/react-query'
import { useUpdateChallenge } from '../../../api/generated/admin/admin'
import type { ChallengeResponse } from '../../../api/generated/model'

/** Live or paused: one click switches. A paused challenge shows its page, but takes nothing new. */
export function LiveSwitch({ challenge }: { challenge: Pick<ChallengeResponse, 'slug' | 'title' | 'status'> }) {
  const client = useQueryClient()
  const update = useUpdateChallenge({ mutation: { onSettled: () => client.invalidateQueries() } })
  const live = challenge.status === 'LIVE'
  return (
    <button
      type="button"
      className={`state-toggle ${live ? 'is-live' : ''}`}
      disabled={update.isPending}
      onClick={() => update.mutate({ slug: challenge.slug, data: { status: live ? 'PAUSED' : 'LIVE' } })}
      aria-label={live ? `Pause ${challenge.title}` : `Resume ${challenge.title}`}
      title={live ? 'Live · click to pause' : 'Paused · click to resume'}
    >
      <span className="state-knob" />
      <span className="state-text">{live ? 'Live' : 'Paused'}</span>
    </button>
  )
}
