import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

/** QR code for a page of this site, so it always matches the address the wall was opened with. */
export function QrCode({ path }: { path: string }) {
  const [svg, setSvg] = useState('')
  const url = `${window.location.origin}${path}`

  useEffect(() => {
    QRCode.toString(url, { type: 'svg', margin: 2, color: { dark: '#15171E', light: '#FFFFFF' } })
      .then(setSvg)
      .catch(() => setSvg(''))
  }, [url])

  return <a className="qr" href={path} aria-label={`Open ${path}`} dangerouslySetInnerHTML={{ __html: svg }} />
}
