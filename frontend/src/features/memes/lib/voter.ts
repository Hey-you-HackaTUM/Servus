const KEY = 'servus-voter'
let fallback = ''

/** A random id for this browser, so each pair of memes counts once per device. Nothing personal. */
export function voterId() {
  try {
    const stored = localStorage.getItem(KEY)
    if (stored) return stored
  } catch {
    /* private mode */
  }
  fallback ||= Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
  try {
    localStorage.setItem(KEY, fallback)
  } catch {
    /* kept in memory only */
  }
  return fallback
}
