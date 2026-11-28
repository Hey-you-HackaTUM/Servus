import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { formatFull } from '../../lib/format'
import { Icon } from '../../lib/icons'
import type { Moment } from '../../mocks/dashboardData'
import { STAIRWAY } from '../../mocks/dashboardData'

const ROTATE_MS = 8000

type Props = {
  map: ReactNode
  total: number
  today: number
  scans: number
  stairway: number
  moments: Moment[]
  onExit: () => void
}

/** Full-screen live view for a public screen, e.g. in the city hall. Readable from a distance, no controls. */
export function Display({ map, total, today, scans, stairway, moments, onExit }: Props) {
  const [index, setIndex] = useState(0)
  const [qr, setQr] = useState('')

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => i + 1), ROTATE_MS)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    // Points to this app's own citizen entry (not built yet); the sticker id says where it was scanned.
    QRCode.toString(`${window.location.origin}/s/RATHAUS`, { type: 'svg', margin: 0, color: { dark: '#15171E', light: '#F2D874' } })
      .then(setQr)
      .catch(() => setQr(''))
  }, [])

  const moment = moments.length ? moments[index % moments.length] : null
  const climbed = Math.min(stairway / STAIRWAY.target, 1)

  return (
    <div className="display">
      <div className="d-circle" aria-hidden="true" />

      <section className="d-left">
        <div className="d-brand rise">
          <span className="say say--big">Servus</span>
          <span className="label-pill">Live in Munich</span>
        </div>
        <h1 className="d-title rise">
          Munich is <em>smiling</em>
        </h1>
        <div className="d-number rise">{formatFull(total)}</div>
        <p className="d-sub rise">
          Joy Points so far · <strong>+{formatFull(today)}</strong> today
        </p>

        {moment && (
          <figure key={moment.id + index} className="card card--ink d-moment">
            <blockquote>“{moment.text}”</blockquote>
            <figcaption>
              {moment.place} <span className="mini">Hey, you too! {moment.heyYouToo}</span>
            </figcaption>
          </figure>
        )}
      </section>

      <section className="d-right">
        <div className="d-map rise">{map}</div>
        <div className="d-cards">
          <div className="card card--blue rise">
            <strong className="d-stat">{formatFull(scans)}</strong>
            <span>stickers scanned today</span>
          </div>
          <div className="card card--ink rise">
            <span>Zugspitze climbed on U-Bahn stairs</span>
            <strong className="d-stat">{Math.round(climbed * 100)} %</strong>
            <div className="bar">
              <i style={{ width: `${climbed * 100}%` }} />
            </div>
          </div>
          <div className="card card--outline d-qr rise">
            {qr && <span className="d-qr-code" dangerouslySetInnerHTML={{ __html: qr }} />}
            <div>
              <strong>Scan &amp; join</strong>
              <span>Your first quest takes one minute.</span>
            </div>
          </div>
        </div>
      </section>

      <button type="button" className="d-exit" onClick={onExit}>
        <Icon name="back" size={14} /> Quest desk
      </button>
    </div>
  )
}
