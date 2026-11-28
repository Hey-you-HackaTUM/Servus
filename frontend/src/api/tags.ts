// QR tags: every printed sticker carries <host>/<code> (e.g. /coffee). The backend knows which
// quest a code opens, so what a sticker shows can change without reprinting it.

import { countTagScan, getGetTagQrUrl } from './generated/tags/tags'

/** Count a scan once per browser session (reloading the page does not count again). */
export function countScan(code: string) {
  const key = `scanned:${code.toUpperCase()}`
  try {
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, '1')
  } catch {
    /* private mode: count it */
  }
  countTagScan(code, { keepalive: true }).catch(() => {})
}

export const qrSvgUrl = (code: string, download = false) =>
  getGetTagQrUrl(encodeURIComponent(code), download ? { download: true } : undefined)
