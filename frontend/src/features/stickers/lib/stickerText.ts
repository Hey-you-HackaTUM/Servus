import type { StickerResponse } from '../../../api/generated/model'
import { formatFull } from '../../../shared/lib/format'

/** A sticker's address as it is printed and typed, without the scheme: "example.org/s/K7QP2". */
export function shortAddress(sticker: StickerResponse): string {
  return sticker.url.replace(/^https?:\/\//, '')
}

/** "1 scan", "1,284 scans". */
export function scanCount(scans: number): string {
  return `${formatFull(scans)} ${scans === 1 ? 'scan' : 'scans'}`
}
