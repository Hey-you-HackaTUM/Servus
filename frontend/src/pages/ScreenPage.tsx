import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { qrSvgUrl } from '../api/tags'
import { CoffeeCounter } from '../components/screen/CoffeeCounter'
import { ComplimentWall } from '../components/screen/ComplimentWall'
import { MemeBoard } from '../components/screen/MemeBoard'
import { useEventLive } from '../components/screen/useEventLive'
import { CHALLENGE_LIST } from '../lib/challenges'
import { Icon } from '../lib/icons'
import './screen.css'

// The hackaTUM event screen: three challenges, one after the other, readable from across the hall.
// /screen rotates; /screen?scene=coffee pins one scene (e.g. a tablet next to the coffee machine).
// The QR codes are the stickers /meme, /coffee, /compliment (see api/tags.ts).
// Keys: ← → or 1 2 3 switch, space pauses, f goes full screen.

const ROTATE_MS = 20_000
const STAGE = { w: 1920, h: 1080 }

const fit = () => Math.min(window.innerWidth / STAGE.w, window.innerHeight / STAGE.h)

function useStageScale() {
  const [scale, setScale] = useState(fit)
  useEffect(() => {
    const onResize = () => setScale(fit())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return scale
}

/** The sticker's QR code from the backend (same style as the printed posters); a plain one if it is offline. */
function StickerQr({ code }: { code: string }) {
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

export function ScreenPage() {
  const [pinned] = useState(() => CHALLENGE_LIST.findIndex((s) => s.scene === new URLSearchParams(window.location.search).get('scene')))
  const [index, setIndex] = useState(Math.max(pinned, 0))
  const [paused, setPaused] = useState(pinned >= 0)
  const scale = useStageScale()
  const live = useEventLive()
  const challenge = CHALLENGE_LIST[index]
  const scene = challenge.scene

  useEffect(() => {
    if (paused) return
    const t = setTimeout(() => setIndex((i) => (i + 1) % CHALLENGE_LIST.length), ROTATE_MS)
    return () => clearTimeout(t)
  }, [index, paused])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % CHALLENGE_LIST.length)
      else if (e.key === 'ArrowLeft') setIndex((i) => (i + CHALLENGE_LIST.length - 1) % CHALLENGE_LIST.length)
      else if (['1', '2', '3'].includes(e.key)) setIndex(Number(e.key) - 1)
      else if (e.key === ' ') setPaused((p) => !p)
      else if (e.key === 'f') document.documentElement.requestFullscreen?.().catch(() => undefined)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className={`screen screen--${scene}`}>
      <div className="stage" style={{ width: STAGE.w, height: STAGE.h, transform: `translate(-50%, -50%) scale(${scale})` }}>
        <header className="sc-head">
          <div className="sc-brand">
            <span className="sc-say">Servus!</span>
            <div>
              <strong>hackaTUM 2026</strong>
              <span className="sc-live-tag">
                <i /> live from Garching
              </span>
            </div>
          </div>

          <nav className="sc-tabs" aria-label="Challenges">
            {CHALLENGE_LIST.map((s, i) => (
              <button key={s.scene} type="button" className={i === index ? 'is-active' : ''} aria-current={i === index} onClick={() => setIndex(i)}>
                <Icon name={s.icon} size={22} strokeWidth={2.2} />
                {s.screen.label}
                {i === index && !paused && <i key={index} className="sc-progress" style={{ animationDuration: `${ROTATE_MS}ms` }} />}
              </button>
            ))}
          </nav>

          <div className="sc-join">
            <StickerQr key={challenge.sticker} code={challenge.sticker} />
            <div>
              <strong>{challenge.screen.join}</strong>
              <span>Scan with your phone</span>
            </div>
          </div>
        </header>

        <main key={scene} className="sc-body">
          {scene === 'memes' && <MemeBoard memes={live.memes} duel={live.duel} votes={live.votes} />}
          {scene === 'coffee' && <CoffeeCounter hours={live.hours} />}
          {scene === 'kind' && <ComplimentWall wall={live.wall} total={live.compliments} />}
        </main>
      </div>
    </div>
  )
}
