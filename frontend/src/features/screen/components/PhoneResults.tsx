import { Suspense } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { ChallengeResponse, ChallengeResults } from '../../../api/generated/model'
import { DesignView } from '../../challenges/components/DesignView'
import { OVERVIEW_PATH, pagePath } from '../../challenges/lib/paths'
import { Brand } from '../../../shared/ui/Brand'
import { Headline } from '../../../shared/ui/Headline'
import '../../../styles/results.css'

type Props = { challenge: ChallengeResponse; results: ChallengeResults }

/** The results of one challenge on a phone: the same live data as the big screen, as a page to scroll. */
export function PhoneResults({ challenge, results }: Props) {
  const [params] = useSearchParams()
  const paused = challenge.status === 'PAUSED'
  return (
    <div className="po">
      <header>
        <Link to={OVERVIEW_PATH} aria-label="All challenges">
          <Brand height={36} tone="ink" />
        </Link>
      </header>
      <main className="results">
        {/* came here right after sending something that is reviewed first */}
        {params.get('sent') === '1' && <p className="po-note">Got yours! If it passes the check, it shows up here.</p>}
        <h1>
          <Headline text={challenge.title} />
        </h1>
        <Suspense fallback={null}>
          <DesignView view="Results" challenge={challenge} results={results} />
        </Suspense>
        {paused ? (
          <p className="po-note">This challenge is taking a break.</p>
        ) : (
          <Link className="po-join" to={pagePath(challenge.slug)}>
            Take part
          </Link>
        )}
      </main>
    </div>
  )
}
