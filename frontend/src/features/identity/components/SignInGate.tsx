import type { ReactNode } from 'react'
import { useStore } from 'zustand'
import { session } from '../lib/session'
import { SignedInUser } from '../lib/signedInUser'
import { SignInPage } from './SignInPage'
import '../../../styles/desk.css'

/** Lets through who is signed in, and shows the sign-in page to everyone else. */
export function SignInGate({ children }: { children: ReactNode }) {
  const now = useStore(session)
  // the desk has just loaded: in a moment it knows whether someone is still signed in
  if (now.status === 'starting') return <div className="desk desk--door" aria-busy="true" />
  if (now.status === 'signed-out') return <SignInPage />
  return <SignedInUser value={now.signIn.user}>{children}</SignedInUser>
}
