import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { changeOwnPassword, signIn } from '../../../api/generated/identity/identity'
import { changeOwnPasswordBodyNewPasswordMax, changeOwnPasswordBodyNewPasswordMin } from '../../../api/generated/identity/identity.zod'
import type { ApiError } from '../../../api/http'
import { TRY_AGAIN } from '../../../shared/lib/messages'
import { useSignedInUser } from '../hooks/useSignedInUser'
import { session } from '../lib/session'

type Passwords = { current: string; fresh: string }

/** Change one's own password: the current one, and the new one twice so a typo does not lock anyone out. */
export function PasswordForm() {
  const user = useSignedInUser()
  const [current, setCurrent] = useState('')
  const [fresh, setFresh] = useState('')
  const [again, setAgain] = useState('')
  const change = useMutation<void, ApiError, Passwords>({
    mutationFn: async (passwords) => {
      await changeOwnPassword({ currentPassword: passwords.current, newPassword: passwords.fresh })
      // A new password signs this person out everywhere, this browser included: its refresh cookie no longer
      // works. Signing in with the new password right away keeps this browser signed in.
      const signedIn = await signIn({ email: user.email, password: passwords.fresh }).catch(() => null)
      session.setState(signedIn ? { status: 'signed-in', signIn: signedIn } : { status: 'signed-out' }, true)
    },
    onSuccess: () => {
      setCurrent('')
      setFresh('')
      setAgain('')
    },
  })
  const different = again !== '' && again !== fresh

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (fresh === again) change.mutate({ current, fresh })
  }

  return (
    <form className="settings-form" onSubmit={submit}>
      <label className="field">
        <span>Current password</span>
        <input type="password" value={current} required autoComplete="current-password" onChange={(event) => setCurrent(event.target.value)} />
      </label>
      <label className="field">
        <span>
          New password <small>at least {changeOwnPasswordBodyNewPasswordMin} characters</small>
        </span>
        <input
          type="password"
          value={fresh}
          required
          minLength={changeOwnPasswordBodyNewPasswordMin}
          maxLength={changeOwnPasswordBodyNewPasswordMax}
          autoComplete="new-password"
          onChange={(event) => setFresh(event.target.value)}
        />
      </label>
      <label className="field">
        <span>New password, once more</span>
        <input type="password" value={again} required autoComplete="new-password" onChange={(event) => setAgain(event.target.value)} />
      </label>
      {different && <p className="form-error">The two new passwords are not the same.</p>}
      {change.isError && (
        <p className="form-error" role="alert">
          {change.error.detail || TRY_AGAIN}
        </p>
      )}
      {change.isSuccess && (
        <p className="form-done" role="status">
          Your password is changed. Every other device you were signed in on is signed out.
        </p>
      )}
      <div className="settings-foot">
        <button type="submit" className="btn btn-primary" disabled={change.isPending || different}>
          Change my password
        </button>
      </div>
    </form>
  )
}
