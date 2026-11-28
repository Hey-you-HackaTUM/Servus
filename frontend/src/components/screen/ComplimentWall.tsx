import type { CSSProperties } from 'react'
import { formatFull } from '../../lib/format'
import type { WallItem } from './useEventLive'
import { WALL_H, WALL_W, wallLayout } from './wallLayout'
import type { Bubble } from './wallLayout'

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

function SpeechBubble({ bubble: b, item }: { bubble: Bubble; item?: WallItem }) {
  // fit the text into the bubble: shorter compliments get bigger letters
  const text = item?.text ?? ''
  const longestWord = Math.max(1, ...text.split(' ').map((word) => word.length))
  const fontSize = Math.min(
    34,
    b.text.h / 3.6,
    b.text.w / (longestWord * 0.62),
    Math.sqrt((b.text.w * b.text.h) / Math.max(text.length, 14)),
  )
  const style = { left: b.x, top: b.y, width: b.w, height: b.h, '--tilt': `${b.tilt}deg` } as CSSProperties

  return (
    <div className={`cw-bubble cw--${b.color} ${item?.fresh ? 'is-fresh' : ''}`} style={style}>
      <svg viewBox={`0 0 ${b.w} ${b.h}`} className="cw-shape" aria-hidden="true">
        <path d={b.path} />
      </svg>
      {item && (
        <p className="cw-text" style={{ fontSize, left: b.text.x, top: b.text.y, width: b.text.w, height: b.text.h }}>
          {item.text}
        </p>
      )}
      {item?.fresh && (
        <span className="cw-new" style={{ left: b.text.x + b.text.w - 40, top: Math.max(b.text.y - 20, 0) }}>
          new
        </span>
      )}
    </div>
  )
}
