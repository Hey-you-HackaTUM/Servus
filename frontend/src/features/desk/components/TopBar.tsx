import { NavLink } from 'react-router'
import { WhoIsSignedIn } from '../../identity/components/WhoIsSignedIn'
import { useSignedInUser } from '../../identity/hooks/useSignedInUser'
import { Brand } from '../../../shared/ui/Brand'

/** The bar on top of the desk: the brand, the way to the people (for admins), and who is signed in. */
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
