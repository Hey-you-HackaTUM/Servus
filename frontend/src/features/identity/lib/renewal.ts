import { renewSignIn } from '../../../api/generated/identity/identity'
import { ApiError } from '../../../api/http'
import { session } from './session'

const EARLY_MS = 60_000 // a new access token is fetched this long before the old one runs out
const SOONEST_MS = 30_000 // but never sooner: a wrong clock on this computer must not make the desk renew in a loop

/** How long to wait before renewing an access token that runs out at `expiresAt` (a time by the server's clock). */
export function renewalDelay(expiresAt: string, now: number): number {
  return Math.max(Date.parse(expiresAt) - now - EARLY_MS, SOONEST_MS)
}

/**
 * The tabs of a browser share the refresh cookie, and a refresh cookie works once. So two tabs must not
 * renew at the same moment: the slower one would be refused and show the sign-in page. Web Locks let one
 * tab go at a time; a browser without them (a page not served over HTTPS) lets each tab go ahead.
 */
function oneTabAtATime<Answer>(task: () => Promise<Answer>): Promise<Answer> {
  return 'locks' in navigator ? navigator.locks.request('naduda-renewal', task) : task()
}

let running: Promise<boolean> | null = null

/**
 * Asks for a new access token; the refresh cookie says who asks. True: there is a fresh token.
 *
 * Whoever asks while a renewal is running gets the answer of that one. Requests that fail together
 * because the token ran out therefore share one renewal, which matters for the same reason as above.
 */
export function renew(): Promise<boolean> {
  running ??= oneTabAtATime(() => renewSignIn())
    .then(
      (signIn) => {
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
