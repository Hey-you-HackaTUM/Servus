import { getGetTagQrUrl } from '../../../api/generated/tags/tags'

/** Where the backend serves the QR code of a sticker, in the style of the printed posters. */
export const qrSvgUrl = (code: string, download = false) =>
  getGetTagQrUrl(encodeURIComponent(code), download ? { download: true } : undefined)
