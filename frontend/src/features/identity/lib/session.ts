import { createStore } from 'zustand/vanilla'
import type { SignInResponse } from '../../../api/generated/model'

/**
 * Who is signed in to the quest desk in this tab.
 *
 * It lives in memory only. The access token is never written to localStorage or sessionStorage, so a
 * script that should not be on the page finds nothing to take along, and closing the tab forgets it.
 * What keeps someone signed in across visits is the refresh cookie, which scripts cannot read.
 */
export type Session =
  | { status: 'starting' } // the desk has just loaded and asks whether someone is still signed in
  | { status: 'signed-out' }
  | { status: 'signed-in'; signIn: SignInResponse }

export const session = createStore<Session>(() => ({ status: 'starting' }))

/** The access token to send right now; null while nobody is signed in. */
export function accessToken(): string | null {
  const now = session.getState()
  return now.status === 'signed-in' ? now.signIn.accessToken : null
}
