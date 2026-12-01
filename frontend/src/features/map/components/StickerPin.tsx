import { Icon } from '../../../shared/ui/Icon'
import type { IconName } from '../../../shared/ui/Icon'

const RING_R = 19
const RING_C = 2 * Math.PI * RING_R

type Props = {
  icon: IconName // of the challenge type the sticker opens
  working: boolean // false: scanning it leads nowhere right now
  share: number // its scans as a share of the most scanned sticker's, 0 to 1: how far the ring is drawn
  look: 'normal' | 'picked' | 'dimmed'
  title: string // of the challenge it opens
  lines: string[] // what else the marker tells, each on a line of its own
}

/**
 * A sticker's marker: a white disc with the icon of its challenge type, and a ring that fills with its scans.
 * What it tells stands next to it while it is pointed at or picked; screen readers always get it.
 */
export function StickerPin({ icon, working, share, look, title, lines }: Props) {
  return (
    <div className={`pin pin--${look} ${working ? '' : 'pin--inactive'}`}>
      <svg className="pin-ring" viewBox="0 0 44 44" aria-hidden="true">
        <circle className="pin-track" cx="22" cy="22" r={RING_R} />
        {working && <circle className="pin-progress" cx="22" cy="22" r={RING_R} strokeDasharray={`${share * RING_C} ${RING_C}`} />}
      </svg>
      <span className="pin-core">
        <Icon name={icon} size={16} strokeWidth={2.3} />
      </span>
      {!working && (
        <span className="pin-badge" aria-hidden="true">
          II
        </span>
      )}
      <span className="pin-label">
        <strong>{title}</strong>
        {lines.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </span>
    </div>
  )
}
