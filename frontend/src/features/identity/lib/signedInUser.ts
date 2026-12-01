import { createContext } from 'react'
import type { UserResponse } from '../../../api/generated/model'

/** The person who is signed in, for everything inside the sign-in gate (components/SignInGate.tsx). */
export const SignedInUser = createContext<UserResponse | null>(null)
