import { useGetChallenge, useGetChallengeResults } from '../../../api/generated/challenges/challenges'
import { POLL_MEDIUM_MS } from '../../../api/polling'

type Watching = {
  everyMs: number // how often the results are asked for again
  inBackground: boolean // also while the tab is hidden: a big screen is often a tab nobody looks at, a phone page is not
}

/** One challenge with what it has to show, both kept fresh while the page is open. */
export function useChallenge(slug: string, { everyMs, inBackground }: Watching) {
  const challenge = useGetChallenge(slug, { query: { refetchInterval: POLL_MEDIUM_MS, refetchIntervalInBackground: inBackground } })
  const results = useGetChallengeResults(slug, { query: { refetchInterval: everyMs, refetchIntervalInBackground: inBackground } })
  return {
    challenge: challenge.data,
    results: results.data,
    missing: challenge.error?.refused ?? false, // no such challenge, or an address the backend does not even take
    failed: challenge.isError || results.isError,
  }
}
