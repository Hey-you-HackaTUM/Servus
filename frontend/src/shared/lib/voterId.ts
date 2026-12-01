const KEY = 'naduda-voter'
// Browsers that voted while the product had its first name keep their id, so they still count once per pair.
const KEY_BEFORE_RENAME = 'servus-voter'
let fallback = ''

/** A random id for this browser, so a device counts once where it should (a pair of photos, a poll). Nothing personal. */
export function voterId() {
  try {
    const stored = localStorage.getItem(KEY) ?? localStorage.getItem(KEY_BEFORE_RENAME)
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
