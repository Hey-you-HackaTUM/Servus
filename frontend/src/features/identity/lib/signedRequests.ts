import { renew } from './renewal'
import { accessToken } from './session'

/** The requests that need to say who asks: the quest desk's API, and "who am I". Everything else is open to everyone. */
const NEEDS_TOKEN = ['/api/admin/', '/api/identity/me']

function withToken(options: RequestInit | undefined, token: string | null): RequestInit | undefined {
  if (token === null) return options
  const headers = new Headers(options?.headers)
  headers.set('Authorization', `Bearer ${token}`)
  return { ...options, headers }
}

/**
 * Sends a request for the quest desk. This is the one place where the access token is added.
 *
 * If the server refuses the token (it ran out, or the server restarted with a new key), the sign-in is
 * renewed once and the request is sent again. The server marks such a refusal with WWW-Authenticate;
 * a 401 without it is an answer of its own, such as "the current password is wrong", and is passed on.
 */
export async function sendSigned(url: string, options?: RequestInit): Promise<Response> {
  if (!NEEDS_TOKEN.some((start) => url.startsWith(start))) return fetch(url, options)

  const sentWith = accessToken()
  const response = await fetch(url, withToken(options, sentWith))
  if (response.status !== 401 || !response.headers.has('WWW-Authenticate')) return response

  // another request may have renewed the sign-in while this one was on its way: then the new token is there already
  const newer = accessToken()
  const renewed = (newer !== null && newer !== sentWith) || (await renew())
  return renewed ? fetch(url, withToken(options, accessToken())) : response
}
