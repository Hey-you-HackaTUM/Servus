// The three hackaTUM challenges on the event screen: meme battle, coffee counter, compliment board.
// Mock data for the prototype. A small simulation (useEventLive) keeps it moving during the demo.

/* ---------------- meme battle ---------------- */

export type ScreenMeme = {
  id: string
  src: string
  title: string
  rating: number // Elo-style score from this-or-that votes
  wins: number
  duels: number
  humor: number // hidden "true funniness" that drives the simulated votes (0..1)
}

// Placeholder memes in real formats. Swap for the team's Discord memes (with the posters' permission).
export const SCREEN_MEMES: ScreenMeme[] = [
  { id: 'hack-coffee', src: '/memes/hack-coffee.jpg', title: 'My only teammate still awake', rating: 1112, wins: 71, duels: 98, humor: 0.82 },
  { id: 'hack-3am', src: '/memes/hack-3am.jpg', title: 'My code at 3 AM', rating: 1096, wins: 64, duels: 92, humor: 0.78 },
  { id: 'hack-demo', src: '/memes/hack-demo.jpg', title: 'Demo in 5 minutes', rating: 1071, wins: 55, duels: 88, humor: 0.7 },
  { id: 'hack-wifi', src: '/memes/hack-wifi.jpg', title: '1 bar, 1000 people', rating: 1043, wins: 47, duels: 85, humor: 0.62 },
  { id: 'hack-sleep', src: '/memes/hack-sleep.jpg', title: 'Sleep: not packed', rating: 1022, wins: 40, duels: 79, humor: 0.58 },
  { id: 'u6', src: '/memes/u6-landscape.jpg', title: 'When the U6 is on time', rating: 1004, wins: 36, duels: 77, humor: 0.55 },
  { id: 'stairs', src: '/memes/stairs-portrait.jpg', title: 'Me, taking the stairs', rating: 983, wins: 31, duels: 74, humor: 0.5 },
  { id: 'wiesn', src: '/memes/wiesn-wide.jpg', title: 'September. We call it Oktoberfest', rating: 962, wins: 26, duels: 70, humor: 0.44 },
  { id: 'bike', src: '/memes/bike-tall.jpg', title: 'Munich cyclists in the rain', rating: 951, wins: 22, duels: 66, humor: 0.4 },
  { id: 'brezn', src: '/memes/brezn-4x5.jpg', title: 'Breakfast, but make it a knot', rating: 940, wins: 19, duels: 63, humor: 0.36 },
]

/* ---------------- coffee counter ---------------- */

export const EVENT_START = new Date('2026-11-27T18:00:00+01:00')
export const EVENT_END = new Date('2026-11-29T14:00:00+01:00')

// One cup from the machine: about 0.2 l, about 9.5 cm tall.
export const CUP_LITRES = 0.2
export const CUP_HEIGHT_M = 0.095
export const BATHTUB_LITRES = 150
export const MINUTES_PER_CUP = 10 // "one person drinking them all, one cup every 10 minutes"

export type Landmark = { id: 'frauenkirche' | 'olympiaturm' | 'zugspitze'; name: string; heightM: number; what: string }
export const LANDMARKS: Landmark[] = [
  { id: 'frauenkirche', name: 'Frauenkirche', heightM: 99, what: 'the Frauenkirche towers' },
  { id: 'olympiaturm', name: 'Olympiaturm', heightM: 291, what: 'the Olympiaturm' },
  { id: 'zugspitze', name: 'Zugspitze', heightM: 2962, what: 'the Zugspitze summit' },
]

/** Hours since the start, clamped to the event (so the demo also works before or after the weekend). */
export function eventHoursNow(now = Date.now()): number {
  const h = Math.floor((now - EVENT_START.getTime()) / 3_600_000)
  const total = Math.floor((EVENT_END.getTime() - EVENT_START.getTime()) / 3_600_000)
  return h < 1 ? 21 : Math.min(h, total) // before the event: pretend it is Saturday 15:00
}

// Typical coffees per hour of the day at a hackathon: arrival rush, a 3 AM spike, breakfast, afternoon slump.
const PER_HOUR_OF_DAY = [46, 40, 38, 64, 22, 14, 12, 30, 92, 98, 84, 62, 58, 54, 81, 77, 60, 58, 88, 74, 66, 58, 52, 49]

/** Coffees per hour since the start (deterministic, so every reload shows the same history). */
export function coffeeHistory(hours: number): number[] {
  return Array.from({ length: hours }, (_, i) => {
    const hourOfDay = (EVENT_START.getHours() + i) % 24
    const wobble = 0.88 + ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.24
    return Math.round(PER_HOUR_OF_DAY[hourOfDay] * wobble)
  })
}

/* ---------------- compliment board ---------------- */

export type Compliment = { id: string; text: string }

// Shown on the wall after a quick check in the Review queue (free text is always moderated).
export const COMPLIMENTS: string[] = [
  'Thanks for lending me your charger at 2 AM',
  'Your team laughs the loudest. Love it.',
  'You explained React hooks so kindly',
  'Whoever refilled the coffee machine: hero',
  'Your pitch gave me goosebumps',
  'Nice hoodie, table 12!',
  'You fixed our bug in 5 minutes. Legend.',
  'Thanks for cleaning up the snack table',
  'Your idea is genuinely brilliant',
  'You made my first hackathon feel easy',
  'The mentor with the green cap: thank you!',
  'You stayed calm when our demo crashed',
  'Your stickers made my laptop prettier',
  'Thanks for the Club-Mate, stranger',
  'You make debugging fun',
  'Your slides look amazing',
  'Thank you for asking if I was okay',
  'You are all doing great. Go sleep a bit!',
  'Table 7, your energy is contagious',
  'You shared your pizza. Respect.',
  'Best rubber duck debugging partner ever',
  'Thanks for explaining git rebase twice',
  'Your team welcomed me like family',
  'The volunteers here are amazing',
]
