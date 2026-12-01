import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SignInResponse } from '../../../api/generated/model'
import { accessToken, session } from './session'
import { sendSigned } from './signedRequests'

const signIn = (accessToken: string): SignInResponse => ({
  accessToken,
  expiresAt: '2026-12-01T10:15:00Z',
  user: { id: 1, email: 'ada@example.org', name: 'Ada', role: 'ADMIN', active: true, createdAt: '2026-12-01T09:00:00Z' },
})
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
/** How the server refuses an access token: no body, and the header that says "this is about your token". */
const tokenRefused = () => new Response(null, { status: 401, headers: { 'WWW-Authenticate': 'Bearer error="invalid_token"' } })

type Call = { url: string; token: string | null }

/**
 * A server that knows one valid access token. Desk requests with another one are refused; a renewal
 * hands out `next` (or is refused itself, if there is none).
 */
function server({ valid, next }: { valid: string; next: string | null }) {
  const calls: Call[] = []
  vi.stubGlobal('fetch', (url: string, options?: RequestInit) => {
    const token = new Headers(options?.headers).get('Authorization')?.replace('Bearer ', '') ?? null
    calls.push({ url, token })
    if (url === '/api/identity/renewal') {
      if (next === null) return Promise.resolve(json(401, { status: 401, detail: 'Please sign in again' }))
      valid = next
      return Promise.resolve(json(200, signIn(next)))
    }
    if (!url.startsWith('/api/admin/') && !url.startsWith('/api/identity/me')) return Promise.resolve(json(200, { open: true }))
    return Promise.resolve(token === valid ? json(200, { for: token }) : tokenRefused())
  })
  return {
    calls,
    renewals: () => calls.filter((call) => call.url === '/api/identity/renewal').length,
    /** What happens when the server restarts with a new key, or the token runs out. */
    forgetToken: () => {
      valid = 'nothing is valid'
    },
  }
}

beforeEach(() => session.setState({ status: 'signed-in', signIn: signIn('current') }, true))
afterEach(() => vi.unstubAllGlobals())

describe('sendSigned', () => {
  it('adds the access token to the requests of the quest desk and to "who am I"', async () => {
    const { calls } = server({ valid: 'current', next: null })
    await sendSigned('/api/admin/stickers')
    await sendSigned('/api/identity/me')
    await sendSigned('/api/identity/me/password', { method: 'PUT', body: '{}' })
    expect(calls.map((call) => call.token)).toEqual(['current', 'current', 'current'])
  })

  it('keeps what the request brought along', async () => {
    const seen: RequestInit[] = []
    vi.stubGlobal('fetch', (_url: string, options: RequestInit) => {
      seen.push(options)
      return Promise.resolve(json(200, {}))
    })
    await sendSigned('/api/admin/challenges', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"slug":"a"}' })
    expect(seen[0].method).toBe('POST')
    expect(seen[0].body).toBe('{"slug":"a"}')
    expect(new Headers(seen[0].headers).get('Content-Type')).toBe('application/json')
  })

  it('sends everything else without a token: public requests, signing in, renewing, signing out', async () => {
    const { calls } = server({ valid: 'current', next: 'next' })
    for (const url of ['/api/challenges', '/api/challenges/coffee/results', '/api/media/x.jpg', '/api/identity/sign-in', '/api/identity/sign-out']) {
      await sendSigned(url)
    }
    expect(calls.map((call) => call.token)).toEqual([null, null, null, null, null])
  })

  it('renews the sign-in once and sends the request again when the token was refused', async () => {
    const { calls, renewals, forgetToken } = server({ valid: 'current', next: 'fresh' })
    forgetToken()
    const response = await sendSigned('/api/admin/stickers')
    expect(await response.json()).toEqual({ for: 'fresh' })
    expect(calls.map((call) => `${call.url} ${call.token}`)).toEqual(['/api/admin/stickers current', '/api/identity/renewal null', '/api/admin/stickers fresh'])
    expect(renewals()).toBe(1)
    expect(accessToken()).toBe('fresh')
  })

  it('lets requests that are refused together share one renewal', async () => {
    const { renewals, forgetToken } = server({ valid: 'current', next: 'fresh' })
    forgetToken()
    const responses = await Promise.all([sendSigned('/api/admin/stickers'), sendSigned('/api/admin/users'), sendSigned('/api/admin/moderation/waiting')])
    expect(responses.map((response) => response.status)).toEqual([200, 200, 200])
    expect(renewals()).toBe(1)
  })

  it('does not renew again for a refusal that arrives after someone else has renewed', async () => {
    const { renewals } = server({ valid: 'fresh', next: 'never asked for' })
    const plain = fetch
    // while this request is on its way with the old token, another one renews the sign-in
    vi.stubGlobal('fetch', (url: string, options?: RequestInit) => {
      const answer = plain(url, options)
      session.setState({ status: 'signed-in', signIn: signIn('fresh') }, true)
      return answer
    })
    const response = await sendSigned('/api/admin/stickers')
    expect(await response.json()).toEqual({ for: 'fresh' })
    expect(renewals()).toBe(0)
  })

  it('shows the sign-in page when the renewal is refused, and passes the refusal on', async () => {
    const { renewals, forgetToken } = server({ valid: 'current', next: null })
    forgetToken()
    const response = await sendSigned('/api/admin/stickers')
    expect(response.status).toBe(401)
    expect(renewals()).toBe(1)
    expect(session.getState()).toEqual({ status: 'signed-out' })
  })

  it('passes on a 401 that is not about the token, such as a wrong current password', async () => {
    const calls: string[] = []
    vi.stubGlobal('fetch', (url: string) => {
      calls.push(url)
      return Promise.resolve(json(401, { status: 401, detail: 'The current password is wrong' }))
    })
    const response = await sendSigned('/api/identity/me/password', { method: 'PUT', body: '{}' })
    expect(await response.json()).toMatchObject({ detail: 'The current password is wrong' })
    expect(calls).toEqual(['/api/identity/me/password'])
    expect(accessToken()).toBe('current')
  })

  it('sends a desk request without a token while nobody is signed in, and does not repeat it forever', async () => {
    session.setState({ status: 'signed-out' }, true)
    const { calls } = server({ valid: 'current', next: null })
    const response = await sendSigned('/api/admin/stickers')
    expect(response.status).toBe(401)
    expect(calls.map((call) => call.url)).toEqual(['/api/admin/stickers', '/api/identity/renewal'])
  })
})
