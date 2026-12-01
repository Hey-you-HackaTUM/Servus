import { NavLink } from 'react-router'
import { useSignOut } from '../../../api/generated/identity/identity'
import { useSignedInUser } from '../hooks/useSignedInUser'
import { ROLES } from '../lib/roles'
import { session } from '../lib/session'

/** For the desk's frame: who is signed in, the way to their password, and the way out. */
export function WhoIsSignedIn() {
  const user = useSignedInUser()
  const signOut = useSignOut({
    mutation: {
      onSuccess: () => session.setState({ status: 'signed-out' }, true),
      // the server still holds this sign-in, so the desk does not pretend it is over
      onError: () => window.alert('Signing out did not work: the server did not answer. You are still signed in.'),
    },
  })

  return (
    <div className="who">
      <span className="who-name">
        <strong>{user.name}</strong>
        <span>{ROLES[user.role].label}</span>
      </span>
      <NavLink className="pill" to="/account">
        My password
      </NavLink>
      <button type="button" className="pill" disabled={signOut.isPending} onClick={() => signOut.mutate()}>
        Sign out
      </button>
    </div>
  )
}
