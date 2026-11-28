import type { CSSProperties } from 'react'
import { formatFull } from '../../lib/format'
import type { WallItem } from './useEventLive'
import { WALL_H, WALL_W, wallLayout } from './wallLayout'
import type { Bubble } from './wallLayout'

// Speech bubbles in a hand-painted style: very different bodies, each with a long pointed tail.
// CSS flips them (see the tail classes), which adds more directions.
// ROOMY ones hold a compliment, a heart or the dots. The order matters: scripts/pack-wall.py places
// each bubble by its real outline and refers to the shapes by their position here.
const ROOMY_PATHS = [
  'M39.8 147.8C24.9 134.5 13 109.9 10 92C7 74 13.7 53.7 22 40C30.3 26.3 45 15.3 60 10C75 4.7 91.3 6.7 112 8C132.7 9.3 165.7 6.3 184 18C202.3 29.7 217.7 58.7 222 78C226.3 97.3 217.7 119.3 210 134C202.3 148.7 187.3 163.3 176 166C164.7 168.7 154.7 149 142 150C129.3 151 117 172.3 100 172C92.6 171.9 83 169.8 73.4 166.4C48.3 167.1 31.6 179.6 24.5 193.8C25.7 176.3 34.7 159.5 39.8 147.8Z', // big round, spike down left
  'M27 133C24.1 127.5 21.7 121.8 20 116C15 99 14.7 75 20 58C25.3 41 38.7 22.7 52 14C65.3 5.3 84.3 5.3 100 6C115.7 6.7 136.3 12.3 146 18C155.7 23.7 149.7 37 158 40C166.3 43 186.7 29.3 196 36C205.3 42.7 212.3 63.3 214 80C215.7 96.7 214 121.3 206 136C198 150.7 183 161.3 166 168C149 174.7 123.3 177.3 104 176C87.5 174.9 70.1 171.3 56.7 164.1C44.5 170.2 28.9 180.1 11.7 182.7C23.6 174.5 32.1 157.1 27 133Z', // tall egg, spike low left
  'M125.9 172.1C119.5 174.2 112.7 175.6 106 176C88.7 177 63.7 172.7 48 164C32.3 155.3 18.7 140 12 124C5.3 108 5.7 83.7 8 68C10.3 52.3 17.3 39 26 30C34.7 21 42.3 18 60 14C77.7 10 109 5.3 132 6C155 6.7 182.7 8.7 198 18C213.3 27.3 222 48 224 62C226 76 218.7 92.3 210 102C201.3 111.7 181.7 110.7 172 120C162.9 128.7 163 146.3 153.9 156.1C159.4 165.3 165.6 179.7 163 195.7C161 182.3 148.6 171.4 125.9 172.1Z', // kidney
  'M86.4 159C71.5 157.7 57 155.1 46 150C28.7 142 14.3 125.7 8 112C1.7 98.3 4 82 8 68C12 54 21.7 36 32 28C42.3 20 58.3 17.5 70 20C81.7 22.5 90 42.3 102 43C114 43.7 126.7 26 142 24C157.3 22 180.3 23.3 194 31C207.7 38.7 219.3 56.2 224 70C228.7 83.8 229.3 100.7 222 114C214.7 127.3 198.3 142.3 180 150C161.7 157.7 134.3 160 112 160C111.9 160 111.8 160 111.7 160C116.6 165.4 122.4 178.7 119.9 193C118.6 178.6 107.7 165.1 86.4 159Z', // wide oval, spike down
  'M184.8 31.1C195.8 40.7 205.1 53.8 210 66C216.7 82.7 218.3 105.7 212 122C205.7 138.3 188.7 154.3 172 164C155.3 173.7 132 180 112 180C92 180 68.3 173.7 52 164C35.7 154.3 20 136.7 14 122C8 107.3 10.7 87.7 16 76C21.3 64.3 42.7 60.7 46 52C49.3 43.3 31.7 30.7 36 24C40.3 17.3 59.3 14 72 12C84.7 10 95.3 10.3 112 12C122.6 13.1 137.2 13.2 150.7 15.4C177.9 20.6 199.5 13.8 212.6 2.2C205 16.4 190.7 26.5 184.8 31.1Z', // round, spike up right
  'M186.7 157.4C186.5 157.6 186.2 157.8 186 158C173.3 168.3 146.3 175.3 132 174C117.7 172.7 111 150.7 100 150C89 149.3 79 170 66 170C53 170 30.7 165.7 22 150C13.3 134.3 12 97 14 76C16 55 17.7 35 34 24C50.3 13 88.3 11.7 112 10C135.7 8.3 160 7.3 176 14C192 20.7 202.7 33.7 208 50C213.3 66.3 211.7 94 208 112C207 116.9 205.9 121.8 204.5 126.5C208.5 143.8 218.8 146.6 226.1 140.6C215.9 151.6 201.7 155.5 186.7 157.4Z', // soft block, spike right
]
const ALL_PATHS = [
  ...ROOMY_PATHS,
  'M100.7 148.8C88.1 144.5 75 136.7 66 130C52.7 120 40.3 107.7 38 92C35.7 76.3 39.7 50.3 52 36C64.3 21.7 91.7 8.3 112 6C132.3 3.7 161 10.3 174 22C187 33.7 192 58.3 190 76C188 93.7 174 115.3 162 128C152.4 138.1 140.3 147.2 127.7 150.6C111 165.8 113.9 182.5 127 191.7C110.7 182.3 103.4 165.3 100.7 148.8Z', // balloon
  'M175.6 142.6C173.3 157 162.3 173.4 150 180C136.3 187.3 108.7 187.3 94 182C79.3 176.7 65 161.3 62 148C59 134.7 78 118 76 102C74 86 49.7 67 50 52C50.3 37 65.7 20 78 12C90.3 4 108.7 0.7 124 4C139.3 7.3 165.3 18 170 32C174.7 46 151 70.3 152 88C152.3 92.5 154 97 156.4 101.4C171.1 125.8 188.8 136.2 204.9 136.4C192 143.1 178.6 142 175.6 142.6Z', // tall capsule, spike right
  'M50.7 149.6C48.4 147 46.8 144.3 46 142C42.7 132 55 116.3 66 108C77 99.7 102.3 103.3 112 92C121.7 80.7 114.7 53.7 124 40C133.3 26.3 152 11 168 10C184 9 213.7 19.3 220 34C226.3 48.7 217.3 79 206 98C194.7 117 172 136.3 152 148C132.1 159.6 103.9 168.9 86.2 168C57.1 163.5 34.8 173.1 23.5 188.5C28.4 169.8 42.2 155.7 50.7 149.6Z', // leaning leaf
  'M175.9 48.9C181.2 48.6 186.1 49.3 190 52C202.7 60.7 208.7 86.7 214 104C219.3 121.3 232.7 145.7 222 156C211.3 166.3 174 163 150 166C126 169 100.3 176 78 174C55.7 172 25.7 165.7 16 154C6.3 142.3 15 120.7 20 104C25 87.3 34.7 66.3 46 54C57.3 41.7 72.7 30.3 88 30C103.3 29.7 121 48.3 138 52C138.9 52.2 139.7 52.3 140.6 52.4C170.1 48.2 187.7 33.2 192.6 14.2C193.4 32.6 183.5 46.8 175.9 48.9Z', // dome, flat bottom
  'M44.9 75.2C47.2 71 49.6 67.2 52 64C62.7 49.7 80.7 37.3 96 36C111.3 34.7 127 54.7 144 56C161 57.3 184.7 38.3 198 44C211.3 49.7 224.3 73 224 90C223.7 107 212 136 196 146C180 156 149.7 146.7 128 150C106.3 153.3 82 170.7 66 166C50.1 161.4 34.6 139.3 32.1 122.4C27.3 98.6 15.9 92.2 6.4 95.3C18 84.5 32.1 80.8 44.9 75.2Z', // wide pebble, spike left
  'M160.4 48.3C171.4 56.8 160.4 79.2 166 94C171.7 109 195 123.7 194 138C193 152.3 177 173.7 160 180C143 186.3 112 180 92 176C72 172 48 169.3 40 156C32 142.7 41.7 111.7 44 96C46.3 80.3 45.3 70.7 54 62C62.7 53.3 78.3 46.3 96 44C103.3 43 113.5 42.1 123.8 42C135.6 27.3 149.2 13.7 167.9 9.8C154.2 14.6 147.1 29.3 160.4 48.3Z', // drop, spike up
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
        return <SpeechBubble key={item ? item.id : `b${i}`} bubble={b} item={item} shape={ALL_PATHS[b.shape]} />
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
