import { CoffeeCounter } from '../../coffee/components/CoffeeCounter'
import { ComplimentWall } from '../../compliments/components/ComplimentWall'
import { MemeBoard } from '../../memes/components/MemeBoard'
import { StickerQr } from './StickerQr'
import { useEventLive } from '../hooks/useEventLive'
import { useSceneRotation } from '../hooks/useSceneRotation'
import { useStageScale } from '../hooks/useStageScale'
import { CHALLENGE_LIST } from '../../challenges/lib/challenges'
import { Icon } from '../../../shared/ui/Icon'
import '../../../styles/screen.css'

// The hackaTUM event screen: three challenges, one after the other, readable from across the hall.
// /screen rotates; /screen?scene=coffee pins one scene (e.g. a tablet next to the coffee machine).
// The QR codes are the stickers /meme, /coffee, /compliment (see StickerQr).

export function ScreenPage() {
  const stage = useStageScale()
  const live = useEventLive()
  const { index, paused, show, rotateMs } = useSceneRotation()
  const challenge = CHALLENGE_LIST[index]
  const scene = challenge.scene

  return (
    <div className={`screen screen--${scene}`}>
      <div className="stage" style={{ width: stage.w, height: stage.h, transform: `translate(-50%, -50%) scale(${stage.scale})` }}>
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
              <button key={s.scene} type="button" className={i === index ? 'is-active' : ''} aria-current={i === index} onClick={() => show(i)}>
                <Icon name={s.icon} size={22} strokeWidth={2.2} />
                {s.screen.label}
                {i === index && !paused && <i key={index} className="sc-progress" style={{ animationDuration: `${rotateMs}ms` }} />}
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
