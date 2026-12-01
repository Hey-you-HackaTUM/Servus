import { Suspense } from 'react'
import { Link } from 'react-router'
import { useGetChallengeResults } from '../../../api/generated/challenges/challenges'
import type { ChallengeResponse } from '../../../api/generated/model'
import { POLL_FAST_MS } from '../../../api/polling'
import { DesignView } from '../../challenges/components/DesignView'
import { pagePath, screenPath } from '../../challenges/lib/paths'
import { Headline } from '../../../shared/ui/Headline'

/** One challenge in the overview on a phone: the top of its results, and the ways on. */
export function PhoneOverview({ challenge }: { challenge: ChallengeResponse }) {
  const { data: results } = useGetChallengeResults(challenge.slug, { query: { refetchInterval: POLL_FAST_MS } })
  return (
    <section className="po-tile">
      <h2>
        <Headline text={challenge.title} />
      </h2>
      <div className="po-peek results">
        {results && (
          <Suspense fallback={null}>
            <DesignView view="Results" challenge={challenge} results={results} />
          </Suspense>
        )}
      </div>
      <nav>
        <Link className="po-join" to={pagePath(challenge.slug)}>
          Take part
        </Link>
        <Link className="po-more" to={screenPath(challenge.slug)}>
          See everything
        </Link>
      </nav>
    </section>
  )
}
