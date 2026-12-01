import { OVERVIEW_PATH } from '../../challenges/lib/paths'
import { WhoIsSignedIn } from '../../identity/components/WhoIsSignedIn'
import { Brand } from '../../../shared/ui/Brand'
import { Icon } from '../../../shared/ui/Icon'

/** The bar on top of the desk: the brand, the way to the big screen, and who is signed in. */
export function TopBar() {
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
        <a className="pill" href={OVERVIEW_PATH} target="_blank" rel="noreferrer" title="Everything that is running, for a public screen">
          <Icon name="display" size={16} /> Big screen
        </a>
        <WhoIsSignedIn />
      </nav>
    </header>
  )
}
