import { useContext } from 'react'
import type { UserResponse } from '../../../api/generated/model'
import { SignedInUser } from '../lib/signedInUser'

/** The person who is signed in. Only for components inside the sign-in gate, where there always is one. */
export function useSignedInUser(): UserResponse {
  const user = useContext(SignedInUser)
  if (user === null) throw new Error('useSignedInUser is used outside the sign-in gate')
  return user
}
