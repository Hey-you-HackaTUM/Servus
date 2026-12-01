import { Link } from 'react-router'
import { useListChallenges } from '../../../api/generated/challenges/challenges'
import { POLL_MEDIUM_MS } from '../../../api/polling'
import { START_PATH } from '../../challenges/lib/paths'
import { useMediaQuery } from '../../../shared/hooks/useMediaQuery'
import { NO_CONNECTION } from '../../../shared/lib/messages'
import { Brand } from '../../../shared/ui/Brand'
import { PHONE } from '../lib/phone'
import { GRID, MAX_TILES, tileGrid } from '../lib/tileGrid'
import { ChallengeScreenPage } from './ChallengeScreenPage'
import { ChallengeTile } from './ChallengeTile'
import { PhoneOverview } from './PhoneOverview'
import { Stage } from './Stage'
import '../../../styles/results.css'

/**
 * Everything that is running, on one screen: a tile per challenge with its QR code and its results.
 * On a phone the same as a page to scroll.
 */
export function OverviewPage() {
  const phone = useMediaQuery(PHONE)
  const { data, isError } = useListChallenges({ query: { refetchInterval: POLL_MEDIUM_MS, refetchIntervalInBackground: true } })
  const running = data?.filter((challenge) => challenge.status === 'LIVE')

  if (running === undefined) return <p className="screen-note">{isError ? NO_CONNECTION : 'Loading…'}</p>

  if (phone) {
    return (
      <div className="po">
        <header>
          <Link to={START_PATH} aria-label="Start page">
            <Brand height={36} tone="ink" />
          </Link>
        </header>
        <main>
          <h1>
            What is <em>going on</em>
          </h1>
          {running.length === 0 && <p className="po-note">Nothing is running right now. Come back soon!</p>}
          {running.map((challenge) => (
            <PhoneOverview key={challenge.slug} challenge={challenge} />
          ))}
        </main>
      </div>
    )
  }

  // a single challenge gets the whole screen: its own scene says more than one tile
  if (running.length === 1) return <ChallengeScreenPage slug={running[0].slug} />

  const shown = running.slice(0, MAX_TILES)
  const grid = tileGrid(shown.length)
  return (
    <Stage look="white">
      <header className="sc-head sc-head--overview">
        <div className="sc-brand">
          <Brand height={64} tone="yellow" />
          <span className="sc-live-tag">
            <i /> live
          </span>
        </div>
        <h1 className="sc-call">
          Scan a code and <em>join in</em>
        </h1>
      </header>
      {shown.length === 0 ? (
        <p className="sc-empty">Nothing is running right now.</p>
      ) : (
        <main className="tiles" style={{ width: GRID.width, height: GRID.height, gap: GRID.gap, gridTemplateColumns: `repeat(${grid.columns}, ${grid.tileWidth}px)` }}>
          {shown.map((challenge) => (
            <ChallengeTile key={challenge.slug} challenge={challenge} width={grid.tileWidth} height={grid.tileHeight} />
          ))}
        </main>
      )}
    </Stage>
  )
}
