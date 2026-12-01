// Which option this browser chose in a poll, so the page can mark it and show the results on the next
// visit. It stays in the browser: the backend only knows the random voter id (shared/lib/voterId.ts).

const key = (slug: string) => `naduda-poll:${slug}`

export function readOwnVote(slug: string): number | null {
  try {
    const stored = localStorage.getItem(key(slug))
    return stored === null ? null : Number(stored)
  } catch {
    return null // private mode
  }
}

export function storeOwnVote(slug: string, optionId: number): void {
  try {
    localStorage.setItem(key(slug), String(optionId))
  } catch {
    /* private mode: the page forgets the choice when it is closed */
  }
}
