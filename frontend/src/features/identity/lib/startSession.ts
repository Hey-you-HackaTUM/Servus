import { sendRequestsWith } from '../../../api/http'
import { queryClient } from '../../../api/queryClient'
import { renew, renewalDelay } from './renewal'
import { session } from './session'
import { sendSigned } from './signedRequests'

/**
 * Called once when the quest desk starts: from now on its requests carry the access token, the token is
 * renewed shortly before it runs out, and someone who signed in on an earlier visit is signed in again
 * without typing anything.
 */
export function startSession(): void {
  sendRequestsWith(sendSigned)

  let timer: ReturnType<typeof setTimeout> | undefined
  session.subscribe((now, before) => {
    clearTimeout(timer)
    // the answer has just arrived, so its lifetime counts from now
    if (now.status === 'signed-in') timer = setTimeout(renew, renewalDelay(now.signIn.expiresInSeconds))
    // what the desk has loaded belongs to the person who was signed in
    if (now.status === 'signed-out' && before.status === 'signed-in') queryClient.clear()
  })

  void renew()
}
