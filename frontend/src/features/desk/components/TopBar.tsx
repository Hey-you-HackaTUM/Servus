import { OVERVIEW_PATH } from '../../challenges/lib/paths'
import { Brand } from '../../../shared/ui/Brand'
import { Icon } from '../../../shared/ui/Icon'
import { usePublicOrigin } from '../hooks/usePublicOrigin'

/** The bar on top of the desk: the brand and the way to the big screen. */
export function TopBar() {
  const origin = usePublicOrigin()
  return (
    <header className="topbar">
      <div className="brand">
        <Brand height={50} tone="yellow" />
        <span className="brand-title">
          <strong>Quest desk</strong>
          <span>Challenges, reviews and stickers</span>
        </span>
      </div>
      <nav className="topbar-actions" aria-label="Desk">
        <a className="pill" href={`${origin}${OVERVIEW_PATH}`} target="_blank" rel="noreferrer" title="Everything that is running, for a public screen">
          <Icon name="display" size={16} /> Big screen
        </a>
      </nav>
    </header>
  )
}
