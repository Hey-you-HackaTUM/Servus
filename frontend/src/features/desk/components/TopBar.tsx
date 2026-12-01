import { NavLink } from 'react-router'
import { OVERVIEW_PATH } from '../../challenges/lib/paths'
import { WhoIsSignedIn } from '../../identity/components/WhoIsSignedIn'
import { useSignedInUser } from '../../identity/hooks/useSignedInUser'
import { Brand } from '../../../shared/ui/Brand'
import { Icon } from '../../../shared/ui/Icon'

/** The bar on top of the desk: the brand, the ways to the big screen and (for admins) to the people, and who is signed in. */
export function TopBar() {
  const user = useSignedInUser()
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
        {user.role === 'ADMIN' && (
          <NavLink className="pill" to="/people" title="Who may sign in to the desk">
            People
          </NavLink>
        )}
        <WhoIsSignedIn />
      </nav>
    </header>
  )
}
