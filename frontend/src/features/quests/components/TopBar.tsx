import { Icon } from '../../../shared/ui/Icon'

type TopBarProps = {
  reviewCount: number
  reviewOpen: boolean
  onReview: () => void
  onDisplay: () => void
}

/** The bar on top of the desk: the brand, the way into moderation and the switch to the live display. */
export function TopBar({ reviewCount, reviewOpen, onReview, onDisplay }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="say say--logo">Servus!</span>
        <span className="brand-title">
          <strong>Quest desk</strong>
          <span>City of Munich</span>
        </span>
      </div>
      <nav className="topbar-actions" aria-label="Desk">
        <button type="button" className={`pill ${reviewOpen ? 'is-active' : ''}`} onClick={onReview}>
          <Icon name="inbox" size={16} /> Moderation
          {reviewCount > 0 && <span className="pill-count pill-count--news">{reviewCount}</span>}
        </button>
        <button type="button" className="pill" onClick={onDisplay} title="Full-screen view for the city hall screen">
          <Icon name="display" size={16} /> Live display
        </button>
      </nav>
    </header>
  )
}
