import { Suspense } from 'react'
import { Link } from 'react-router'
import { POLL_SLOW_MS } from '../../../api/polling'
import { NO_CONNECTION } from '../../../shared/lib/messages'
import { CitizenShell } from '../../../shared/ui/CitizenShell'
import { useChallenge } from '../hooks/useChallenge'
import { OVERVIEW_PATH, START_PATH } from '../lib/paths'
import { DesignView } from './DesignView'
import '../../../styles/citizen.css'

type Props = {
  slug: string
  place?: string // where the scanned sticker hangs
}

/** Where people take part in a challenge: the page its type and design make of it. */
export function ChallengePage({ slug, place }: Props) {
  const { challenge, results, missing, failed } = useChallenge(slug, { everyMs: POLL_SLOW_MS, inBackground: false })

  return (
    <CitizenShell place={place}>
      {missing ? (
        <section className="c-card">
          <h1 className="c-title">This challenge is gone</h1>
          <p className="c-lead">Maybe it is over, or the address has a typo. There are others to try.</p>
          <Link className="c-btn" to={START_PATH}>
            See all challenges
          </Link>
        </section>
      ) : challenge && results ? (
        <Suspense fallback={null}>
          <DesignView view="Page" challenge={challenge} results={results} />
        </Suspense>
      ) : (
        <p className="c-loading">{failed ? NO_CONNECTION : 'Loading…'}</p>
      )}
      {!missing && (
        <footer className="c-foot">
          <Link to={START_PATH}>More challenges</Link>
          <Link to={OVERVIEW_PATH}>See what is going on</Link>
        </footer>
      )}
    </CitizenShell>
  )
}
