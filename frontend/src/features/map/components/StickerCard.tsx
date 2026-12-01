import { Link } from 'react-router'
import type { ChallengeResponse, StickerResponse } from '../../../api/generated/model'
import { timeAgo } from '../../../shared/lib/format'
import { useNow } from '../../../shared/hooks/useNow'
import { Icon } from '../../../shared/ui/Icon'
import { typeInfo } from '../../challenges/lib/challengeTypes'
import { scanCount, shortAddress } from '../../stickers/lib/stickerText'
import { stickerStatus } from '../lib/stickerStatus'

const CLOCK_MS = 30_000 // "5 min ago" does not need to tick faster

type Props = {
  sticker: StickerResponse
  challenge: ChallengeResponse | undefined // the one it opens; undefined while the list does not have it
  onMove: () => void
  onTakeOff: () => void
  onClose: () => void
}

/** The picked sticker in full: what it opens, its note, its scans, the way to its challenge, and what can be done with its place. */
export function StickerCard({ sticker, challenge, onMove, onTakeOff, onClose }: Props) {
  const now = useNow(CLOCK_MS)
  const type = challenge ? typeInfo(challenge.type) : null
  const status = stickerStatus(sticker, challenge)

  return (
    <section className="map-box sticker-card" aria-label="The picked sticker">
      <header>
        <span className={`row-icon ${status.working ? '' : 'is-off'}`}>
          <Icon name={type?.icon ?? 'pin'} size={17} strokeWidth={2.3} />
        </span>
        <span className="card-kind">
          {type?.label ?? 'Challenge'} · <b className={status.working ? 'is-live' : ''}>{status.label}</b>
        </span>
        <button type="button" className="card-close" onClick={onClose} aria-label="Close">
          <Icon name="x" size={16} />
        </button>
      </header>
      <h2>{challenge?.title ?? sticker.challengeSlug}</h2>
      <p className="card-note">{sticker.label || <i>No note on where it hangs</i>}</p>
      <dl>
        <div>
          <dt>Scans</dt>
          <dd>
            {scanCount(sticker.scans)}
            {sticker.lastScanAt !== null && <small> · last one {timeAgo(Date.parse(sticker.lastScanAt), now)}</small>}
          </dd>
        </div>
        <div>
          <dt>Address</dt>
          <dd>{shortAddress(sticker)}</dd>
        </div>
      </dl>
      {!status.working && <p className="card-paused">Scanning it leads nowhere right now.</p>}
      <footer>
        <Link className="btn btn-primary btn-small" to={`/challenges/${sticker.challengeSlug}`}>
          Open challenge
        </Link>
        <button type="button" className="btn btn-quiet btn-small" onClick={onMove}>
          Move…
        </button>
        <button type="button" className="btn btn-quiet btn-small" onClick={onTakeOff}>
          Take off the map
        </button>
      </footer>
    </section>
  )
}
