import { renewSignIn, signOut } from '../../../api/generated/identity/identity'
import { ApiError } from '../../../api/http'
import { inTurn } from './inTurn'
import { session } from './session'

const EARLY_MS = 60_000 // a new access token is fetched this long before the old one runs out
const SOONEST_MS = 30_000 // but never sooner: a wrong clock on this computer must not make the desk renew in a loop

/** How long to wait before renewing an access token that runs out at `expiresAt` (a time by the server's clock). */
export function renewalDelay(expiresAt: string, now: number): number {
  return Math.max(Date.parse(expiresAt) - now - EARLY_MS, SOONEST_MS)
}

let running: Promise<boolean> | null = null

/**
 * Asks for a new access token; the refresh cookie says who asks. True: there is a fresh token.
 *
 * Whoever asks while a renewal is running gets the answer of that one. Requests that fail together
 * because the token ran out therefore share one renewal. That matters because a refresh cookie works
 * once: of two renewals sent together the second would be refused, and the person signed out.
 */
export function renew(): Promise<boolean> {
  running ??= inTurn(() => renewSignIn())
    .then(
      (signIn) => {
        // Signed out while this renewal was on its way (it can overtake where the browser has no Web Locks):
        // signed out is signed out. The cookie the renewal brought is ended too.
        if (session.getState().status === 'signed-out') {
          void signOut().catch(() => undefined)
          return false
        }
        session.setState({ status: 'signed-in', signIn }, true)
        return true
      },
      (failure: unknown) => {
        // No answer or "not now" while someone is signed in: the sign-in stays, a later request tries again.
        // A clear no (the cookie is missing, used up or too old), or no answer when the desk starts: signed out.
        const refused = failure instanceof ApiError && failure.refused
        if (refused || session.getState().status === 'starting') session.setState({ status: 'signed-out' }, true)
        return false
      },
    )
    .finally(() => {
      running = null
    })
  return running
}
