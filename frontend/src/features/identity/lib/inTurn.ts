/**
 * Lets everything that replaces or ends the refresh cookie take turns: a renewal, a new password, signing out.
 *
 * The tabs of a browser share that cookie, and it works once. If two tabs renewed at the same moment, the
 * slower one would be refused and show the sign-in page. And signing out while a renewal is on its way
 * could end the old cookie just as a new one arrives, which would leave the person signed in.
 * Web Locks let one go at a time, across tabs; a browser without them (a page not served over HTTPS)
 * lets each go ahead.
 */
export function inTurn<Answer>(task: () => Promise<Answer>): Promise<Answer> {
  return 'locks' in navigator ? navigator.locks.request('naduda-sign-in', task) : task()
}
