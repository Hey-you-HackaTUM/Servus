import { useGetChallenge, useGetChallengeResults } from '../../../api/generated/challenges/challenges'
import { POLL_MEDIUM_MS } from '../../../api/polling'

/**
 * One challenge with what it has to show, both kept fresh while the page is open (a big screen is
 * often a tab nobody looks at, so they are asked for in a hidden tab too).
 */
export function useChallenge(slug: string, resultsEveryMs: number) {
  const challenge = useGetChallenge(slug, { query: { refetchInterval: POLL_MEDIUM_MS, refetchIntervalInBackground: true } })
  const results = useGetChallengeResults(slug, { query: { refetchInterval: resultsEveryMs, refetchIntervalInBackground: true } })
  return {
    challenge: challenge.data,
    results: results.data,
    missing: challenge.error?.status === 404,
    failed: challenge.isError || results.isError,
  }
}
