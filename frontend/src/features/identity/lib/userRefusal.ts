import type { ApiError } from '../../../api/http'
import { BACKEND_UNREACHABLE, TRY_AGAIN } from '../../../shared/lib/messages'

/** Why adding, changing or deleting someone did not work, in words an admin can act on. */
export function userRefusal(error: ApiError): string {
  // "Someone with this e-mail address exists already"
  if (error.status === 409) return `${error.detail}. They are in the list above: if they lost their access, give it back there instead of adding them again.`
  if (error.status === 0) return `${BACKEND_UNREACHABLE}. Please try again in a moment.`
  // everything else comes with its reason: "This is the last admin; someone has to be able to manage the users",
  // "Your role does not allow this", or the fields that are wrong
  return error.detail || TRY_AGAIN
}
