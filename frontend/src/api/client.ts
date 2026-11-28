// Single entry point for all backend calls.
// In dev mode, Vite forwards /api to http://localhost:8000 (see vite.config.ts).

export const BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!res.ok) throw new ApiError(`${method} ${path} failed: ${res.status}`, res.status)
  return res.json() as Promise<T>
}

export const apiGet = <T>(path: string) => request<T>('GET', path)
export const apiPost = <T>(path: string, body?: unknown) => request<T>('POST', path, body)

export type Health = { status: string }

export const getHealth = () => apiGet<Health>('/health')

// ----- Challenges (public) -----

export type ChallengeSlug = 'meme' | 'coffee' | 'compliments'
export type EntryChallenge = Exclude<ChallengeSlug, 'coffee'>
export type CupSize = 'espresso' | 'cup' | 'mug'

export type Entry = {
  id: number
  challenge: EntryChallenge
  text: string
  status: 'pending' | 'approved'
  created_at: number
  reactions: number
}

export type EntryBoard = { paused: boolean; count: number; entries: Entry[] }
export type CoffeeCounter = { paused: boolean; cups: number; ml: number }
export type ChallengeState = { meme: EntryBoard; compliments: EntryBoard; coffee: CoffeeCounter }

export const getState = () => apiGet<ChallengeState>('/state')
export const sendEntry = (challenge: EntryChallenge, text: string) => apiPost('/entries', { challenge, text })
export const reactToEntry = (id: number) => apiPost(`/entries/${id}/react`)
export const addCup = (size: CupSize) => apiPost<CoffeeCounter>('/coffee', { size })

// ----- Moderation (admin app only) -----

export const getAdminConfig = () => apiGet<{ public_url: string }>('/admin/config')
export const getAdminEntries = () => apiGet<Entry[]>('/admin/entries')
export const approveEntry = (id: number, text: string) => apiPost(`/admin/entries/${id}/approve`, { text })
export const deleteEntry = (id: number) => request('DELETE', `/admin/entries/${id}`)
export const setChallengePaused = (slug: ChallengeSlug, paused: boolean) => request('PUT', `/admin/challenges/${slug}`, { paused })
