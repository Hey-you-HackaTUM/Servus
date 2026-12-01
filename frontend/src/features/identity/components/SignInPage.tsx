import { useState } from 'react'
import type { FormEvent } from 'react'
import { useSignIn } from '../../../api/generated/identity/identity'
import type { ApiError } from '../../../api/http'
import { BACKEND_UNREACHABLE, TRY_AGAIN } from '../../../shared/lib/messages'
import { Brand } from '../../../shared/ui/Brand'
import { session } from '../lib/session'

/** Why signing in did not work, in words for the person at the keyboard. */
function refusal(error: ApiError): string {
  if (error.status === 429) return 'Too many attempts. Please wait a minute and try again.'
  if (error.status === 0) return `${BACKEND_UNREACHABLE}. Please try again in a moment.`
  return error.detail || TRY_AGAIN
}

/** The door of the quest desk: e-mail address and password. */
export function SignInPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const signIn = useSignIn({ mutation: { onSuccess: (answer) => session.setState({ status: 'signed-in', signIn: answer }, true) } })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    signIn.mutate({ data: { email: email.trim(), password } })
  }

  return (
    <div className="desk desk--door">
      <form className="door" onSubmit={submit}>
        <Brand height={50} tone="yellow" />
        <h1>
          Quest <em>desk</em>
        </h1>
        <p>Sign in to create challenges, review what people sent and manage the stickers.</p>
        <label className="field">
          <span>E-mail address</span>
          <input type="email" value={email} required autoFocus autoComplete="username" onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" value={password} required autoComplete="current-password" onChange={(event) => setPassword(event.target.value)} />
        </label>
        {signIn.isError && (
          <p className="form-error" role="alert">
            {refusal(signIn.error)}
          </p>
        )}
        <button type="submit" className="btn btn-primary" disabled={signIn.isPending}>
          {signIn.isPending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
