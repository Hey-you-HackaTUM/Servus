import type { ApiError } from '../../../api/http'
import { BACKEND_UNREACHABLE, TRY_AGAIN } from '../../../shared/lib/messages'

/** Why adding or changing someone did not work, in words an admin can act on. */
export function userRefusal(error: ApiError): string {
  // the server answers a missing right without a text of its own
  if (error.status === 403) return 'Only admins manage who may sign in.'
  // "Someone with this e-mail address exists already"
  if (error.status === 409) return `${error.detail}. They are in the list above: if they lost their access, give it back there instead of adding them again.`
  if (error.status === 0) return `${BACKEND_UNREACHABLE}. Please try again in a moment.`
  // everything else comes with its reason, e.g. "This is the last admin; someone has to be able to manage the users"
  return error.detail || TRY_AGAIN
}
