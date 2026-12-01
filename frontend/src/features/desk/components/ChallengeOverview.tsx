import { getGetChallengeQrCodeUrl } from '../../../api/generated/stickers/stickers'
import { useGetChallengeResults } from '../../../api/generated/challenges/challenges'
import type { ChallengeResponse } from '../../../api/generated/model'
import { POLL_FAST_MS } from '../../../api/polling'
import { ChallengeQr } from '../../challenges/components/ChallengeQr'
import { pagePath, screenPath } from '../../challenges/lib/paths'
import { Icon } from '../../../shared/ui/Icon'
import { usePublicOrigin } from '../hooks/usePublicOrigin'
import { DESK_TYPES } from '../lib/deskTypes'

/** A challenge at a glance: how it is doing, the ways to its page and screen, its QR code, and the type's own tools. */
export function ChallengeOverview({ challenge }: { challenge: ChallengeResponse }) {
  const origin = usePublicOrigin()
  const { data: results } = useGetChallengeResults(challenge.slug, { query: { refetchInterval: POLL_FAST_MS } })
  const desk = DESK_TYPES[challenge.type]
  const Tools = desk?.Tools
  const page = `${origin}${pagePath(challenge.slug)}`

  return (
    <div className="work-body">
      <section className="glance">
        <div className="glance-now">
          <span>Right now</span>
          <strong>{results && desk && results.type === challenge.type ? desk.glance(results) : '…'}</strong>
          <p>{challenge.status === 'LIVE' ? 'Live: people can take part.' : 'Paused: its page says it is taking a break, and nothing new is counted.'}</p>
          <nav>
            <a className="btn btn-ghost btn-small" href={page} target="_blank" rel="noreferrer">
              <Icon name="external" size={14} /> Open its page
            </a>
            <a className="btn btn-ghost btn-small" href={`${origin}${screenPath(challenge.slug)}`} target="_blank" rel="noreferrer">
              <Icon name="display" size={14} /> Open its big screen
            </a>
          </nav>
        </div>
        <figure className="glance-qr">
          <ChallengeQr slug={challenge.slug} title={challenge.title} />
          <figcaption>
            <span>{page.replace(/^https?:\/\//, '')}</span>
            <a className="link" href={getGetChallengeQrCodeUrl(challenge.slug)} download={`${challenge.slug}-qr.svg`}>
              Download the QR code
            </a>
          </figcaption>
        </figure>
      </section>
      {Tools && <Tools challenge={challenge} />}
    </div>
  )
}
