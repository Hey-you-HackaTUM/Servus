import type { CSSProperties } from 'react'
import { formatFull } from '../../lib/format'
import type { WallItem } from './useEventLive'
import { WALL_H, WALL_W, wallLayout } from './wallLayout'
import type { Bubble } from './wallLayout'

// Speech bubbles in a hand-painted style: very different bodies, each with a long pointed tail.
// CSS flips them (see the tail classes), which adds more directions.
// ROOMY ones hold a compliment, a heart or the dots; the others are only used for small empty bubbles.
const ROOMY_PATHS = [
  'M38 146C24.5 132.3 12.5 108.8 10 92C7.3 74.3 14.3 55.3 24 42C33.7 28.7 52 18 68 12C84 6 101.3 4.3 120 6C138.7 7.7 163.3 10 180 22C196.7 34 215 59 220 78C225 97 220.3 120.7 210 136C199.7 151.3 177 164 158 170C139 176 115.7 175.7 96 172C87.9 170.5 79.4 168.4 71.2 165.6C49.4 168.5 33.8 181.3 25.4 193.4C28 177.9 35.9 160.6 38 146Z', // big round, spike down left
  'M31.7 140.8C26.5 133.1 22.4 124.5 20 116C15.3 99.3 15.3 76.7 22 60C28.7 43.3 43.3 25.3 60 16C76.7 6.7 101.3 3.3 122 4C142.7 4.7 169 8 184 20C199 32 208.3 57 212 76C215.7 95 213.7 118.7 206 134C198.3 149.3 183 161 166 168C149 175 123.3 177.3 104 176C89.4 175 73.9 172.1 61.2 166.4C44.8 170.5 27.9 179.7 13 184.1C22.6 175.1 32.4 159.8 31.7 140.8Z', // tall egg, spike low left
  'M117.3 174.2C112.9 175.2 108.5 175.8 104 176C87 176.7 63.3 172.7 48 164C32.7 155.3 18.7 140 12 124C5.3 108 5 83.3 8 68C11 52.7 20.3 40.7 30 32C39.7 23.3 49 20.3 66 16C83 11.7 110 5.3 132 6C154 6.7 182.7 10.7 198 20C213.3 29.3 222.3 47.7 224 62C225.7 76.3 216.3 94.7 208 106C199.7 117.3 183.7 121 174 130C164.3 139 161.7 152.3 150 160C149 160.6 148 161.3 146.9 161.9C149.5 170.5 157.1 182.7 159.4 195.4C152.2 184.8 138 175.2 117.3 174.2Z', // kidney
  'M92.1 159.4C75.3 158.4 58.4 155.7 46 150C28.7 142 14.3 125.3 8 112C1.7 98.7 1.3 83.7 8 70C14.7 56.3 30 38.7 48 30C66 21.3 93.7 18.3 116 18C138.3 17.7 164 19.3 182 28C200 36.7 217.3 55.7 224 70C230.7 84.3 229.3 100.7 222 114C214.7 127.3 198.3 142.3 180 150C162.4 157.4 136.4 159.8 114.5 160C114.3 168.3 118.6 181 119.6 191.6C115.2 180.9 106.4 168.1 92.1 159.4Z', // wide oval, spike down
  'M192 41.6C198.8 49.3 204.4 57.8 208 66C215.3 82.7 218 105.7 212 122C206 138.3 188.7 154.3 172 164C155.3 173.7 132 180 112 180C92 180 68.3 174 52 164C35.7 154 20 136.3 14 120C8 103.7 10 81.7 16 66C22 50.3 35 35 50 26C65 17 86.3 12.7 106 12C123.9 11.4 146.5 12.7 163.2 19.7C185.3 21.3 203.5 13.1 215.3 4.3C208.2 16.6 196.2 29.5 192 41.6Z', // round, spike up right
  'M190.4 154.3C189 155.6 187.6 156.9 186 158C171.7 168.3 144.3 172.3 122 174C99.7 175.7 69 175 52 168C35 161 26 148.3 20 132C14 115.7 13.3 87.7 16 70C18.7 52.3 20 36 36 26C52 16 89.3 11.7 112 10C134.7 8.3 156.3 9.3 172 16C187.7 22.7 200 34 206 50C212 66 211.3 94 208 112C207.5 114.7 207 117.5 206.4 120.2C209.7 134.6 219.4 139.1 226.9 139.2C216.8 144.6 203.7 147.5 190.4 154.3Z', // soft block, spike right
]
const ALL_PATHS = [
  ...ROOMY_PATHS,
  'M100.6 150.1C85.4 146.4 69.4 137.8 60 128C47.5 115 39.3 91.7 40 74C40.7 56.3 51.5 33.3 64 22C76.5 10.7 98 6 115 6C132 6 153.5 10.7 166 22C178.5 33.3 189.3 56.3 190 74C190.7 91.7 182.5 115 170 128C160.6 137.8 144.6 146.4 129.4 150.1C117.5 162.4 116.7 178.5 118.6 190.4C113.5 178.5 109.8 162.4 100.6 150.1Z', // balloon
  'M164.1 135.9C159.7 149.2 153.4 162.4 146 170C136 180.3 120.7 184.7 108 184C95.3 183.3 78.7 176.7 70 166C61.3 155.3 58 137 56 120C54 103 54.7 80.7 58 64C61.3 47.3 67 30 76 20C85 10 99 4 112 4C125 4 144.3 9.7 154 20C163.7 30.3 167.7 49 170 66C171.6 77.8 172 91.8 170.7 105C177.4 122 190.1 131.7 200.9 136C189 136.9 174.8 134.1 164.1 135.9Z', // tall capsule, spike right
  'M52.4 144.9C51.1 142.1 50.3 139.1 50 136C49 124.7 55.7 107 66 92C76.3 77 94.3 59 112 46C129.7 33 155.7 17.3 172 14C188.3 10.7 203 18 210 26C217 34 219 48 214 62C209 76 195 95.7 180 110C165 124.3 142 139.7 124 148C113.3 152.9 101.4 156.9 90.9 159C63.7 161.1 40.7 172.1 25.8 183.7C33.8 169.5 47.5 155.1 52.4 144.9Z', // leaning leaf
  'M180.6 56C194.2 68 207.4 85.5 214 98C222.3 113.7 224 131 220 142C216 153 207.3 160 190 164C172.7 168 140.7 165.7 116 166C91.3 166.3 59 169 42 166C25 163 17 159 14 148C11 137 16 116 24 100C32 84 47.3 63 62 52C76.7 41 94 34.7 112 34C124.5 33.5 139.3 35.3 152.9 40C173.3 38.4 185.9 26.8 190.7 14.9C190.3 29.4 183.7 44.4 180.6 56Z', // dome, flat bottom
  'M35.5 73.7C38.1 69.5 41.6 65.5 46 62C61.3 50 98.3 36.7 122 34C145.7 31.3 171.3 36.3 188 46C204.7 55.7 220.7 76.7 222 92C223.3 107.3 211.7 127.3 196 138C180.3 148.7 150.3 154.7 128 156C105.7 157.3 78.3 154.3 62 146C51.3 140.5 41.9 131 36.1 121.1C27.3 104.1 15.8 99.1 7.1 97.8C15.7 91.4 27.1 86.2 35.5 73.7Z', // wide pebble, spike left
  'M153.3 50.5C155 51.6 156.6 52.8 158 54C171 65.3 181.7 90.3 182 108C182.3 125.7 172.3 148 160 160C147.7 172 125.7 179.7 108 180C90.3 180.3 66 173.3 54 162C42 150.7 35.3 129.3 36 112C36.7 94.7 46.7 70 58 58C69.3 46 87.3 40.7 104 40C108.7 39.8 114.1 39.9 119.6 40.5C134.4 30.5 147.1 17.2 160.6 9.9C151.6 18.5 145 33.7 153.3 50.5Z', // drop, spike up
]
// bubbles from this size on may carry text
const ROOMY_FROM = 58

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
        const set = b.deco || b.r >= ROOMY_FROM ? ROOMY_PATHS : ALL_PATHS
        const shape = set[(i * 5) % set.length]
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
