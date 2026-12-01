import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SignInResponse } from '../../../api/generated/model'
import { renew, renewalDelay } from './renewal'
import { accessToken, session } from './session'

const signIn = (accessToken: string): SignInResponse => ({
  accessToken,
  expiresAt: '2026-12-01T10:15:00Z',
  user: { id: 1, email: 'ada@example.org', name: 'Ada', role: 'ADMIN', active: true, createdAt: '2026-12-01T09:00:00Z' },
})
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

/** Answers every renewal with the next of these, and counts them. */
function serverAnswers(...answers: (() => Response | Promise<Response>)[]) {
  const asked = vi.fn((url: string) => {
    expect(url).toBe('/api/identity/renewal')
    return Promise.resolve(answers.shift()!())
  })
  vi.stubGlobal('fetch', asked)
  return asked
}

afterEach(() => vi.unstubAllGlobals())

describe('renewalDelay', () => {
  const at = (iso: string) => Date.parse(iso)

  it('renews a minute before the token runs out', () => {
    expect(renewalDelay('2026-12-01T10:15:00Z', at('2026-12-01T10:00:00Z'))).toBe(14 * 60_000)
  })

  it('never renews in a hurry, even if this computer thinks the token has long run out', () => {
    expect(renewalDelay('2026-12-01T10:15:00Z', at('2026-12-01T10:14:50Z'))).toBe(30_000)
    expect(renewalDelay('2026-12-01T10:15:00Z', at('2026-12-01T12:00:00Z'))).toBe(30_000)
  })
})

describe('renew', () => {
  beforeEach(() => session.setState({ status: 'signed-in', signIn: signIn('old') }, true))

  it('takes the new access token', async () => {
    serverAnswers(() => json(200, signIn('new')))
    expect(await renew()).toBe(true)
    expect(accessToken()).toBe('new')
  })

  it('is shared by everyone who asks while it is running: the refresh cookie works once', async () => {
    const asked = serverAnswers(() => json(200, signIn('new')))
    const answers = await Promise.all([renew(), renew(), renew()])
    expect(answers).toEqual([true, true, true])
    expect(asked).toHaveBeenCalledTimes(1)
  })

  it('asks again the next time, once the running one is done', async () => {
    const asked = serverAnswers(
      () => json(200, signIn('second')),
      () => json(200, signIn('third')),
    )
    await renew()
    await renew()
    expect(asked).toHaveBeenCalledTimes(2)
    expect(accessToken()).toBe('third')
  })

  it('signs out when the server says the sign-in is over', async () => {
    serverAnswers(() => json(401, { status: 401, detail: 'Please sign in again' }))
    expect(await renew()).toBe(false)
    expect(session.getState()).toEqual({ status: 'signed-out' })
  })

  it('keeps the sign-in when the server does not answer, or says "not now"', async () => {
    serverAnswers(
      () => Promise.reject(new TypeError('network down')),
      () => json(429, { status: 429, detail: 'Too many requests' }),
      () => json(503, {}),
    )
    for (let attempt = 0; attempt < 3; attempt++) {
      expect(await renew()).toBe(false)
      expect(accessToken()).toBe('old')
    }
  })

  it('shows the sign-in page if the server does not answer while the desk starts', async () => {
    session.setState({ status: 'starting' }, true)
    serverAnswers(() => Promise.reject(new TypeError('network down')))
    expect(await renew()).toBe(false)
    expect(session.getState()).toEqual({ status: 'signed-out' })
  })
})
