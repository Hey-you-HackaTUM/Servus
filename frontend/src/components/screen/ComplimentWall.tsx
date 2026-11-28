import type { CSSProperties } from 'react'
import { formatFull } from '../../lib/format'
import type { WallItem } from './useEventLive'
import { WALL_H, WALL_W, wallLayout } from './wallLayout'
import type { Bubble } from './wallLayout'

// Organic speech-bubble shapes: softly uneven ovals with a curved tail to the bottom left (flipped
// with CSS for the other tails). All fill about the same area, so the layout and the text fit.
const BUBBLE_PATHS = [
  'M40 151.7C24.7 140.4 13.9 125.5 9.4 109.5C5 93.6 6.8 76.6 14.6 61.4C22.4 46.3 36.2 32.9 53.7 23.7C71.2 14.4 92.3 9.2 113.5 9C134.7 8.8 156 13.5 173.8 22.4C191.6 31.3 205.9 44.3 214.3 59.3C222.6 74.3 225.1 91.2 221.2 107.3C217.3 123.3 207 138.4 192.2 150.1C177.3 161.7 157.9 169.9 137.1 173.2C116.3 176.6 94.2 175.1 74.5 169C68.5 187.7 55 196 31 195C44 187 44 175.5 40 151.7Z',
  'M47.4 156.4C33.2 144.7 24 129.1 19.8 113C15.7 96.9 16.3 80 22.1 64.2C27.9 48.5 39.2 33.9 54.8 23.9C70.3 13.8 89.7 8.5 108.8 8C128 7.5 147.1 11.4 164.1 19.1C181 26.7 196.1 38.5 205.6 53.4C215 68.3 218.3 86.2 214.6 102.8C211 119.4 201 134.3 188.1 146.1C175.1 157.9 159.2 167.1 141.2 172.5C123.2 177.9 102.8 179.2 83.8 174.5C77.8 190.7 64 198 40 197C53 189 51.4 178.7 47.4 156.4Z',
  'M38.1 143.4C23 132.6 11.1 118.9 6.1 103.5C1.1 88.2 3.8 71.5 13.7 57.7C23.7 44 40.2 33.6 58.4 26.8C76.5 20.1 96.5 16.4 117.1 16.1C137.8 15.8 159.6 19.4 178 28C196.4 36.6 210.6 50.2 217.4 65.1C224.3 80 224.3 95.9 219.4 110.5C214.5 125.1 204.6 138.8 190 149.5C175.3 160.2 155.6 167.6 134.5 169.5C113.5 171.5 91.8 168.2 72.9 161.4C66.9 180.6 42 189 18 188C31 180 42.1 167.9 38.1 143.4Z',
  'M39.1 153.8C24 143.2 13.6 127.9 11.2 111.5C8.8 95.1 14.1 78.3 23.4 64C32.7 49.6 45.5 37.2 61.1 26.9C76.7 16.7 96 8.6 116.9 6.6C137.8 4.5 159.4 9.1 175.7 18.9C192 28.7 203 43 209 57.9C215.1 72.8 217 88.7 213.8 104.6C210.7 120.5 201.9 136.4 187.5 148.7C173.1 161 153.6 169.1 133.7 172.4C113.7 175.6 93.3 174.6 74.5 169.7C68.5 190.1 58 199 34 198C47 190 43.1 178.1 39.1 153.8Z',
  'M45 146C30.9 134.3 20.1 120.5 13.8 105.3C7.5 90 6.3 73.1 12.5 57.8C18.8 42.4 32.6 29.3 50.3 21.2C68 13.1 89 9.9 109.5 10.8C130 11.7 150.5 16.6 168.3 25.3C186.1 34 201 46.7 210 61.4C219.1 76.2 222.1 92.7 219.6 108.2C217 123.8 208.9 138.6 196 150.6C183 162.5 164.7 171.4 144.2 174.6C123.6 177.8 101.3 175 82.3 167.8C76.3 186.7 46 195 22 194C35 186 49 172.4 45 146Z',
  'M50.4 156.4C35.8 145.1 25.1 131.5 18.1 116.4C11.1 101.3 8.2 84.2 13 67.7C17.7 51.3 30.4 36.3 47.3 26.6C64.2 16.9 84.3 12.1 104.1 10.9C123.8 9.6 144 11.5 162.8 17.8C181.7 24.1 198.8 35.4 208.9 50.3C218.9 65.2 221.3 83 217.8 99.1C214.3 115.3 205.8 130.1 194.1 143C182.3 155.9 166.5 167.2 147.2 173.5C127.9 179.7 105.4 180.1 85.8 174.4C79.8 192.1 70 200 46 199C59 191 54.4 179.8 50.4 156.4Z',
  'M27.6 143C14.7 130.5 8.3 114.7 8 99.3C7.6 83.8 12.6 68.6 22 54.7C31.5 40.8 46.1 28 65.1 19.8C84 11.5 107.2 8.2 128.7 10.8C150.2 13.3 169.5 21.2 184.7 31.5C199.9 41.9 211.6 54.7 218.4 69.2C225.2 83.8 226.4 100.3 220.1 115.6C213.8 130.9 200.1 144.6 182.6 154.1C165.2 163.5 144.4 169.1 123.4 170.8C102.3 172.6 80.3 170.4 61.1 163.4C55.1 177.5 38 184 14 183C27 175 31.6 165 27.6 143Z',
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
