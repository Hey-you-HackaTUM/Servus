// Layout of the compliment wall: a dense, playful field of speech bubbles around a free centre,
// big bubbles first, small ones filling the gaps. Seeded, so the wall looks the same on every load.

export const WALL_W = 1920
export const WALL_H = 960

export type BubbleColor = 'blue' | 'yellow' | 'ink' | 'sky' | 'mist'
export type Tail = 'bl' | 'br' | 'tl' | 'tr'
export type Bubble = {
  x: number // centre
  y: number
  r: number // vertical radius; the bubble is 1.15 r wide on each side
  color: BubbleColor
  tail: Tail
  tilt: number // degrees, only used for bubbles with text
  deco: 'heart' | 'dots' | null
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Weighted palette: mostly blue and yellow, some light blues, a little ink as the accent.
const COLORS: BubbleColor[] = ['blue', 'blue', 'blue', 'yellow', 'yellow', 'yellow', 'sky', 'sky', 'mist', 'mist', 'ink']
const TAILS: Tail[] = ['bl', 'br', 'bl', 'br', 'tl', 'tr']

// Free space in the middle for the title.
export const CENTRE = { w: 900, h: 400 }

function layout(): Bubble[] {
  const rnd = mulberry32(20261128)
  const out: Bubble[] = []
  const ex0 = WALL_W / 2 - CENTRE.w / 2
  const ex1 = WALL_W / 2 + CENTRE.w / 2
  const ey0 = WALL_H / 2 - CENTRE.h / 2
  const ey1 = WALL_H / 2 + CENTRE.h / 2
  const tries = 26000
  for (let i = 0; i < tries && out.length < 320; i++) {
    const t = i / tries
    const r = 15 + 122 * Math.pow(1 - t, 3.2) * (0.78 + 0.22 * rnd())
    const w = r * 1.15
    const x = w + 10 + rnd() * (WALL_W - 2 * w - 20)
    const y = r + 10 + rnd() * (WALL_H - 2 * r - 20)
    if (x + w > ex0 && x - w < ex1 && y + r > ey0 && y - r < ey1) continue
    const free = out.every((b) => {
      const dx = (b.x - x) / 1.15
      const dy = b.y - y
      return Math.hypot(dx, dy) > b.r + r + 5
    })
    if (!free) continue
    out.push({
      x,
      y,
      r,
      color: COLORS[Math.floor(rnd() * COLORS.length)],
      tail: TAILS[Math.floor(rnd() * TAILS.length)],
      tilt: (rnd() - 0.5) * 8,
      deco: null,
    })
  }
  for (const b of out) {
    if (b.r < 48) {
      const d = rnd()
      b.deco = d < 0.22 ? 'heart' : d < 0.36 ? 'dots' : null
    }
  }
  return out
}

let cache: { bubbles: Bubble[]; slots: number[] } | null = null

/** The wall (computed once, on first use). The biggest bubbles carry compliments. */
export function wallLayout() {
  if (!cache) {
    const bubbles = layout()
    const slots = bubbles
      .map((b, i) => ({ r: b.r, i }))
      .filter((b) => b.r >= 88)
      .sort((a, b) => b.r - a.r)
      .slice(0, 14)
      .map((b) => b.i)
    cache = { bubbles, slots }
  }
  return cache
}
