import type { CSSProperties } from 'react'
import { formatFull } from '../../lib/format'
import type { WallItem } from './useEventLive'
import { WALL_H, WALL_W, wallLayout } from './wallLayout'
import type { Bubble } from './wallLayout'

// Hand-drawn speech-bubble shapes, each one slightly uneven, with a soft tail to the bottom left
// (flipped with CSS for the other tails). All fill about the same area, so the layout and the text fit.
const BUBBLE_PATHS = [
  'M48 154C18 136 4 112 8 84C13 40 58 8 118 9C176 10 224 38 223 88C222 142 176 177 114 176C100 176 88 175 77 171C66 186 46 197 22 198C40 187 49 173 48 154Z',
  'M52 158C24 146 7 120 9 94C11 52 48 17 104 11C170 4 226 34 224 90C222 135 190 170 132 175C114 177 97 176 84 172C74 185 58 196 34 199C48 187 56 175 52 158Z',
  'M40 150C15 131 3 104 11 75C22 34 62 14 100 18C118 20 128 9 156 12C199 18 226 52 222 95C218 146 170 178 112 175C98 174 86 173 74 168C62 182 42 193 18 192C35 181 43 167 40 150Z',
  'M45 156C20 143 8 118 10 90C13 50 36 26 76 17C112 9 154 6 187 24C218 42 228 68 222 96C216 126 198 154 166 166C136 177 104 181 79 171C70 185 52 197 28 197C42 186 49 173 45 156Z',
  'M50 155C22 141 5 113 12 82C21 42 73 5 135 11C190 17 225 55 221 99C216 148 160 179 104 175C94 174 85 173 76 170C68 184 52 195 30 196C43 184 52 171 50 155Z',
]
const HEART = 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z'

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
        <span className="sc-kicker">Compliment board</span>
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
        <span className="cw-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
      {item?.fresh && <span className="cw-new">new</span>}
    </div>
  )
}
