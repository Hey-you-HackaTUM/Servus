import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { qrSvgUrl } from '../api/tags'
import { CoffeeCounter } from '../components/screen/CoffeeCounter'
import { ComplimentWall } from '../components/screen/ComplimentWall'
import { MemeBoard } from '../components/screen/MemeBoard'
import { useEventLive } from '../components/screen/useEventLive'
import { Icon } from '../lib/icons'
import './screen.css'

// The hackaTUM event screen: three challenges, one after the other, readable from across the hall.
// /screen rotates; /screen?scene=coffee pins one scene (e.g. a tablet next to the coffee machine).
// The QR codes are the stickers /meme, /coffee, /compliment (see api/tags.ts).
// Keys: ← → or 1 2 3 switch, space pauses, f goes full screen.

const SCENES = [
  { id: 'memes', label: 'Meme battle', icon: 'meme', join: 'Vote for the funniest meme', sticker: 'meme' },
  { id: 'coffee', label: 'Coffee counter', icon: 'coffee', join: 'Got a coffee? Count it', sticker: 'coffee' },
  { id: 'kind', label: 'Compliment board', icon: 'heart', join: 'Write a compliment', sticker: 'compliment' },
] as const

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
  const [pinned] = useState(() => SCENES.findIndex((s) => s.id === new URLSearchParams(window.location.search).get('scene')))
  const [index, setIndex] = useState(Math.max(pinned, 0))
  const [paused, setPaused] = useState(pinned >= 0)
  const scale = useStageScale()
  const live = useEventLive()
  const scene = SCENES[index]

  useEffect(() => {
    if (paused) return
    const t = setTimeout(() => setIndex((i) => (i + 1) % SCENES.length), ROTATE_MS)
    return () => clearTimeout(t)
  }, [index, paused])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % SCENES.length)
      else if (e.key === 'ArrowLeft') setIndex((i) => (i + SCENES.length - 1) % SCENES.length)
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
    <div className={`screen screen--${scene.id}`}>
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
            {SCENES.map((s, i) => (
              <button key={s.id} type="button" className={i === index ? 'is-active' : ''} aria-current={i === index} onClick={() => setIndex(i)}>
                <Icon name={s.icon} size={22} strokeWidth={2.2} />
                {s.label}
                {i === index && !paused && <i key={index} className="sc-progress" style={{ animationDuration: `${ROTATE_MS}ms` }} />}
              </button>
            ))}
          </nav>

          <div className="sc-join">
            <StickerQr key={scene.sticker} code={scene.sticker} />
            <div>
              <strong>{scene.join}</strong>
              <span>Scan with your phone</span>
            </div>
          </div>
        </header>

        <main key={scene.id} className="sc-body">
          {scene.id === 'memes' && <MemeBoard memes={live.memes} duel={live.duel} votes={live.votes} />}
          {scene.id === 'coffee' && <CoffeeCounter hours={live.hours} />}
          {scene.id === 'kind' && <ComplimentWall wall={live.wall} total={live.compliments} />}
        </main>
      </div>
    </div>
  )
}
