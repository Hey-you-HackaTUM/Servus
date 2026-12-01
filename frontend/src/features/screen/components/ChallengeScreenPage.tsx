import { Suspense } from 'react'
import { POLL_FAST_MS } from '../../../api/polling'
import { DesignView } from '../../challenges/components/DesignView'
import { useChallenge } from '../../challenges/hooks/useChallenge'
import { useMediaQuery } from '../../../shared/hooks/useMediaQuery'
import { NO_CONNECTION } from '../../../shared/lib/messages'
import { PHONE } from '../lib/phone'
import { PhoneResults } from './PhoneResults'
import '../../../styles/screen.css'

/** One challenge for everyone to watch: its scene on a big screen, its results as a page on a phone. */
export function ChallengeScreenPage({ slug }: { slug: string }) {
  const phone = useMediaQuery(PHONE)
  const { challenge, results, missing, failed } = useChallenge(slug, { everyMs: POLL_FAST_MS, inBackground: !phone })

  if (!challenge || !results) {
    return <p className="screen-note">{missing ? 'This challenge is gone.' : failed ? NO_CONNECTION : 'Loading…'}</p>
  }
  if (phone) return <PhoneResults challenge={challenge} results={results} />
  return (
    <Suspense fallback={null}>
      <DesignView view="Screen" challenge={challenge} results={results} />
    </Suspense>
  )
}
