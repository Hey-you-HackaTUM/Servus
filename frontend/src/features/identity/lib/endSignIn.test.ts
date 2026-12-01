import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SignInResponse } from '../../../api/generated/model'
import { endSignIn } from './endSignIn'
import { renew } from './renewal'
import { accessToken, session } from './session'

const signIn = (accessToken: string): SignInResponse => ({
  accessToken,
  expiresAt: '2026-12-01T10:15:00Z',
  expiresInSeconds: 900,
  user: { id: 1, email: 'ada@example.org', name: 'Ada', role: 'ADMIN', active: true, createdAt: '2026-12-01T09:00:00Z' },
})

beforeEach(() => session.setState({ status: 'signed-in', signIn: signIn('current') }, true))
afterEach(() => vi.unstubAllGlobals())

describe('endSignIn', () => {
  it('tells the server and forgets the access token', async () => {
    const asked: string[] = []
    vi.stubGlobal('fetch', (url: string) => {
      asked.push(url)
      return Promise.resolve(new Response(null, { status: 204 }))
    })
    await endSignIn()
    expect(asked).toEqual(['/api/identity/sign-out'])
    expect(accessToken()).toBeNull()
    expect(session.getState()).toEqual({ status: 'signed-out' })
  })

  it('stays signed in when the server does not answer, because the cookie still works', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('network down')))
    await expect(endSignIn()).rejects.toMatchObject({ status: 0 })
    expect(accessToken()).toBe('current')
  })

  it('waits for a renewal that is on its way, so the desk does not come back signed in', async () => {
    const order: string[] = []
    vi.stubGlobal('fetch', async (url: string) => {
      order.push(`asked ${url}`)
      if (url === '/api/identity/renewal') {
        await new Promise((done) => setTimeout(done, 20)) // the renewal takes a while
        order.push('renewal answered')
        return new Response(JSON.stringify(signIn('renewed')), { status: 200, headers: { 'content-type': 'application/json' } })
      }
      return new Response(null, { status: 204 })
    })
    const renewal = renew()
    await endSignIn()
    await renewal
    // signing out is sent only after the renewal is done, so it ends the cookie the renewal brought
    expect(order).toEqual(['asked /api/identity/renewal', 'renewal answered', 'asked /api/identity/sign-out'])
    expect(session.getState()).toEqual({ status: 'signed-out' })
  })

  it('stays signed out where the browser has no Web Locks and the renewal answers after signing out', async () => {
    vi.stubGlobal('navigator', {})
    const order: string[] = []
    vi.stubGlobal('fetch', async (url: string) => {
      order.push(`asked ${url}`)
      if (url === '/api/identity/renewal') {
        await new Promise((done) => setTimeout(done, 20))
        return new Response(JSON.stringify(signIn('renewed')), { status: 200, headers: { 'content-type': 'application/json' } })
      }
      return new Response(null, { status: 204 })
    })
    const renewal = renew()
    await endSignIn()
    expect(await renewal).toBe(false)
    expect(session.getState()).toEqual({ status: 'signed-out' })
    // the cookie that the late renewal brought is ended as well
    expect(order).toEqual(['asked /api/identity/renewal', 'asked /api/identity/sign-out', 'asked /api/identity/sign-out'])
  })
})
