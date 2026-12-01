import { signOut } from '../../../api/generated/identity/identity'
import { inTurn } from './inTurn'
import { session } from './session'

/**
 * Signs out on this device: the server ends the sign-in and clears the refresh cookie, and the desk
 * forgets the access token. If the server does not answer, the sign-in is not over, and the desk does not
 * pretend it is: the promise fails and the person stays signed in.
 */
export async function endSignIn(): Promise<void> {
  await inTurn(() => signOut())
  session.setState({ status: 'signed-out' }, true)
}
