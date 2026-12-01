// QR stickers: every printed sticker carries <address>/<code> (e.g. /coffee). The backend knows which
// challenge a code opens, so what a sticker shows can change without reprinting it.

import { countStickerScan } from '../../../api/generated/stickers/stickers'

/** Count a scan once per browser session (reloading the page does not count again). */
export function countScan(code: string) {
  const key = `scanned:${code.toUpperCase()}`
  try {
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, '1')
  } catch {
    /* private mode: count it */
  }
  countStickerScan(code, { keepalive: true }).catch(() => {})
}
