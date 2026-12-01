import { useQueryClient } from '@tanstack/react-query'
import { useUndoLatestCheckIn } from '../../../api/generated/admin/admin'
import { getGetChallengeResultsQueryKey, useGetChallengeResults } from '../../../api/generated/challenges/challenges'
import type { CheckInSettings } from '../../../api/generated/model'
import type { ChallengeOf } from '../../../features/challenges/lib/design'
import { TRY_AGAIN } from '../../../shared/lib/messages'

/** For the quest desk: takes back the latest tap, e.g. one made while testing. */
export function UndoLatestCheckIn({ challenge }: { challenge: ChallengeOf<CheckInSettings> }) {
  const client = useQueryClient()
  const key = getGetChallengeResultsQueryKey(challenge.slug)
  const { data: results } = useGetChallengeResults(challenge.slug)
  const undo = useUndoLatestCheckIn({ mutation: { onSuccess: (counted) => client.setQueryData(key, counted) } })
  const nothingCounted = results?.type !== 'check-in' || results.checkIns === 0

  return (
    <div className="field">
      <span>Counted by mistake?</span>
      <button
        type="button"
        className="btn btn-ghost btn-small tool-button"
        disabled={undo.isPending || nothingCounted}
        onClick={() => window.confirm('Take back the latest check-in?') && undo.mutate({ slug: challenge.slug })}
      >
        Undo the latest check-in
      </button>
      {undo.isError && (
        <p className="form-error" role="alert">
          {undo.error.detail || TRY_AGAIN}
        </p>
      )}
    </div>
  )
}
