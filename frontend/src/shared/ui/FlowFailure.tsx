import type { ApiError } from '../../api/http'

/** Why sending did not work, in words a visitor can act on. Renders nothing while there is no error. */
export function FlowFailure({ error }: { error: ApiError | null }) {
  if (!error) return null
  const message =
    error.status === 429
      ? 'That was quick! Try again in a minute.'
      : error.detail || 'That didn’t work. Check your connection and try again.'
  return (
    <p className="c-small" role="alert">
      {message}
    </p>
  )
}
