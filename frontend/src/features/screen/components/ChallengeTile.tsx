import { Suspense } from 'react'
import { useGetChallengeResults } from '../../../api/generated/challenges/challenges'
import type { ChallengeResponse } from '../../../api/generated/model'
import { POLL_FAST_MS } from '../../../api/polling'
import { ChallengeQr } from '../../challenges/components/ChallengeQr'
import { DesignView } from '../../challenges/components/DesignView'
import { typeInfo } from '../../challenges/lib/challengeTypes'
import { Icon } from '../../../shared/ui/Icon'
import { COLUMN_WIDTH, columnScale } from '../lib/tileGrid'
import '../../../styles/results.css'

const HEAD_HEIGHT = 196 // the tile's title and QR code
const PADDING = 24
const MIN_SHOWN = 420 // px of the results column that must stay visible, however low the tile is

type Props = { challenge: ChallengeResponse; width: number; height: number }

/** One challenge on the overview screen: its title, the QR code that opens it, and its results at a glance. */
export function ChallengeTile({ challenge, width, height }: Props) {
  const { data: results } = useGetChallengeResults(challenge.slug, { query: { refetchInterval: POLL_FAST_MS, refetchIntervalInBackground: true } })
  const type = typeInfo(challenge.type)
  const bodyWidth = width - 2 * PADDING
  const bodyHeight = height - HEAD_HEIGHT - PADDING
  const scale = columnScale(bodyWidth, bodyHeight, MIN_SHOWN)

  return (
    <article className="tile" style={{ width, height }}>
      <header className="tile-head" style={{ height: HEAD_HEIGHT }}>
        <div>
          <span className="tile-pill">
            <Icon name={type.icon} size={15} strokeWidth={2.6} /> {type.label}
          </span>
          <h2>{challenge.title}</h2>
        </div>
        <ChallengeQr className="tile-qr" slug={challenge.slug} title={challenge.title} />
      </header>
      <div className="tile-body" style={{ height: bodyHeight }}>
        {/* drawn at the width the designs are made for, then magnified as a whole */}
        <div className="results" style={{ width: COLUMN_WIDTH, transform: `scale(${scale})` }}>
          {results && (
            <Suspense fallback={null}>
              <DesignView view="Results" challenge={challenge} results={results} />
            </Suspense>
          )}
        </div>
      </div>
    </article>
  )
}
