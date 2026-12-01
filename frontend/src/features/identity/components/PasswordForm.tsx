import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { changeOwnPassword } from '../../../api/generated/identity/identity'
import { changeOwnPasswordBodyNewPasswordMax, changeOwnPasswordBodyNewPasswordMin } from '../../../api/generated/identity/identity.zod'
import type { ChangePasswordRequest, SignInResponse } from '../../../api/generated/model'
import type { ApiError } from '../../../api/http'
import { TRY_AGAIN } from '../../../shared/lib/messages'
import { inTurn } from '../lib/inTurn'
import { session } from '../lib/session'

/** Change one's own password: the current one, and the new one twice so a typo does not lock anyone out. */
export function PasswordForm() {
  const [current, setCurrent] = useState('')
  const [fresh, setFresh] = useState('')
  const [again, setAgain] = useState('')
  const change = useMutation<SignInResponse, ApiError, ChangePasswordRequest>({
    // the answer brings a new refresh cookie, so this waits its turn behind a renewal that is on its way
    mutationFn: (passwords) => inTurn(() => changeOwnPassword(passwords)),
    // every other device is signed out; this one gets a new sign-in with the answer and stays
    onSuccess: (signIn) => {
      session.setState({ status: 'signed-in', signIn }, true)
      setCurrent('')
      setFresh('')
      setAgain('')
    },
  })
  const different = again !== '' && again !== fresh

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (fresh === again) change.mutate({ currentPassword: current, newPassword: fresh })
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
