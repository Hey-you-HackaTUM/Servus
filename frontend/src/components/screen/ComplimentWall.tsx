import type { CSSProperties } from 'react'
import { formatFull } from '../../lib/format'
import type { WallItem } from './useEventLive'
import { WALL_H, WALL_W, wallLayout } from './wallLayout'
import type { Bubble } from './wallLayout'
import { BUBBLE_PATHS, HEART } from './bubbleShapes'

/** Compliment board: a wall of speech bubbles, the newest compliments pop in. */
export function ComplimentWall({ wall, total }: { wall: WallItem[]; total: number }) {
  const bySlot = new Map(wall.map((w) => [w.slot, w]))
  const { bubbles, slots } = wallLayout()

  return (
    <div className="cw" style={{ width: WALL_W, height: WALL_H }}>
      {bubbles.map((b, i) => {
        const slot = slots.indexOf(i)
        const item = slot >= 0 ? bySlot.get(slot) : undefined
        // the shape belongs to the place on the wall, so it stays the same across reloads
        const shape = BUBBLE_PATHS[(i * 3) % BUBBLE_PATHS.length]
        return <SpeechBubble key={item ? item.id : `b${i}`} bubble={b} item={item} shape={shape} />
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

function SpeechBubble({ bubble: b, item, shape }: { bubble: Bubble; item?: WallItem; shape: string }) {
  const w = b.r * 2.3
  const h = b.r * 2
  const text = item?.text
  // fit the text to the bubble: shorter compliments get bigger letters
  const fontSize = text ? Math.min(b.r * 0.25, (1.1 * b.r) / Math.sqrt(text.length)) : 0
  const style = {
    left: b.x - w / 2,
    top: b.y - h / 2,
    width: w,
    height: h,
    '--tilt': `${text ? b.tilt : 0}deg`,
  } as CSSProperties

  return (
    <div className={`cw-bubble cw--${b.color} cw-tail--${b.tail} ${item?.fresh ? 'is-fresh' : ''}`} style={style}>
      <svg viewBox="0 0 230 200" className="cw-shape" preserveAspectRatio="none" aria-hidden="true">
        <path d={shape} />
      </svg>
      {text && (
        <p className="cw-text" style={{ fontSize }}>
          {text}
        </p>
      )}
      {b.deco === 'heart' && (
        <svg viewBox="0 0 24 24" className="cw-deco" aria-hidden="true">
          <path d={HEART} />
        </svg>
      )}
      {b.deco === 'dots' && (
        <svg viewBox="0 0 52 12" className="cw-dots" aria-hidden="true">
          <circle cx="6" cy="6" r="6" />
          <circle cx="26" cy="6" r="6" />
          <circle cx="46" cy="6" r="6" />
        </svg>
      )}
      {item?.fresh && <span className="cw-new">new</span>}
    </div>
  )
}
