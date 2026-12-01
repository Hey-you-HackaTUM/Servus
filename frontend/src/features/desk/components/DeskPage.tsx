import { NavLink, Outlet } from 'react-router'
import { WhoIsSignedIn } from '../../identity/components/WhoIsSignedIn'
import { useSignedInUser } from '../../identity/hooks/useSignedInUser'
import { Icon } from '../../../shared/ui/Icon'
import { ChallengeList } from './ChallengeList'
import { TopBar } from './TopBar'
import '../../../styles/desk.css'

/**
 * The quest desk. The panel on the left is its navigation: the map (the home view), the challenges, below them
 * the team (for admins) and, as the last entry, who is signed in. What is open shows on the right.
 */
export function DeskPage() {
  const user = useSignedInUser()
  return (
    <div className="desk">
      <TopBar />
      <nav className="panel" aria-label="Desk">
        <NavLink className="nav-entry nav-home" to="/" end>
          <span className="row-icon">
            <Icon name="map" size={17} strokeWidth={2.3} />
          </span>
          <span className="quest-text">
            <strong>Map</strong>
            <span>Where the stickers hang</span>
          </span>
        </NavLink>
        <ChallengeList />
        <div className="panel-foot">
          {user.role === 'ADMIN' && (
            <NavLink className="nav-entry" to="/team">
              <span className="row-icon">
                <Icon name="people" size={17} strokeWidth={2.3} />
              </span>
              <span className="quest-text">
                <strong>Team</strong>
                <span>Who may sign in</span>
              </span>
            </NavLink>
          )}
          <WhoIsSignedIn />
        </div>
      </nav>
      <main className="workzone">
        <Outlet />
      </main>
    </div>
  )
}
