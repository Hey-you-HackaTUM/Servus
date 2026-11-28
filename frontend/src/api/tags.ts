import { BASE_URL } from './client'

// QR tags: every printed sticker carries <host>/<code> (e.g. /coffee). The backend knows which
// quest a code opens, so what a sticker shows can change without reprinting it.

export type PublicTag = { id: string; quest: string; label: string; url: string }
export type Tag = PublicTag & { active: boolean; created_at: number; scans: number; last_scan: number | null }

/** The backend answered: this code is not (or no longer) an active sticker. */
export class UnknownTag extends Error {}

const tagPath = (code: string) => `${BASE_URL}/tags/${encodeURIComponent(code)}`

export async function resolveTag(code: string, signal?: AbortSignal): Promise<PublicTag> {
  const res = await fetch(tagPath(code), { signal })
  if (res.status === 404 || res.status === 422) throw new UnknownTag(code)
  if (!res.ok) throw new Error(`Sticker lookup failed: ${res.status}`)
  return res.json()
}

/** Count a scan once per browser session (reloading the page does not count again). */
export function countScan(code: string) {
  const key = `scanned:${code.toUpperCase()}`
  if (sessionStorage.getItem(key)) return
  sessionStorage.setItem(key, '1')
  fetch(`${tagPath(code)}/scans`, { method: 'POST', keepalive: true }).catch(() => sessionStorage.removeItem(key))
}

export async function listTags(quest?: string): Promise<Tag[]> {
  const res = await fetch(`${BASE_URL}/tags${quest ? `?quest=${encodeURIComponent(quest)}` : ''}`)
  if (!res.ok) throw new Error(`Loading stickers failed: ${res.status}`)
  return res.json()
}

export async function createTag(quest: string, label: string): Promise<Tag> {
  const res = await fetch(`${BASE_URL}/tags`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quest, label }),
  })
  if (!res.ok) throw new Error(`Creating a sticker failed: ${res.status}`)
  return res.json()
}

export const qrSvgUrl = (code: string, download = false) => `${tagPath(code)}/qr.svg${download ? '?download=true' : ''}`
