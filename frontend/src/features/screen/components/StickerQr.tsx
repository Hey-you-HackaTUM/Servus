import QRCode from 'qrcode'
import { useState } from 'react'
import { qrSvgUrl } from '../../tags/lib/qrSvgUrl'

/** The sticker's QR code from the backend (same style as the printed posters); a plain one if it is offline. */
export function StickerQr({ code }: { code: string }) {
  const [fallback, setFallback] = useState('')
  if (fallback) return <span className="sc-qr" dangerouslySetInnerHTML={{ __html: fallback }} />
  return (
    <img
      className="sc-qr sc-qr--img"
      src={qrSvgUrl(code)}
      alt={`QR code: ${window.location.host}/${code}`}
      onError={() => {
        QRCode.toString(`${window.location.origin}/${code}`, { type: 'svg', margin: 0, color: { dark: '#15171E', light: '#FFFFFF' } })
          .then(setFallback)
          .catch(() => undefined)
      }}
    />
  )
}
