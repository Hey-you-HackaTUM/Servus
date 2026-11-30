import { formatFull } from '../../../shared/lib/format'
import { SpeechBubble } from './SpeechBubble'
import type { WallItem } from '../../screen/hooks/useEventLive'
import { WALL_H, WALL_W, wallLayout } from '../lib/wallLayout'

/** Compliment board: a wall of speech bubbles, the newest compliments pop in. */
export function ComplimentWall({ wall, total }: { wall: WallItem[]; total: number }) {
  const bySlot = new Map(wall.map((w) => [w.slot, w]))
  const { bubbles, slots } = wallLayout()

  return (
    <div className="cw" style={{ width: WALL_W, height: WALL_H }}>
      {/* every bubble is drawn; it stays empty until a compliment takes its place */}
      {bubbles.map((bubble, i) => {
        const item = bySlot.get(slots.indexOf(i))
        // a new key when it gets its compliment, so it pops in
        return <SpeechBubble key={item ? item.id : `b${i}`} bubble={bubble} item={item} />
      })}

      <div className="cw-centre">
        <h1>
          Love <em>hackaTUM?</em> Say it.
        </h1>
        <p>Scan the code, tell us what you love about hackaTUM, watch it land on the wall.</p>
        <span className="cw-count">
          <strong>{formatFull(total)}</strong> compliments so far · each one is checked before it shows up
        </span>
      </div>
    </div>
  )
}
