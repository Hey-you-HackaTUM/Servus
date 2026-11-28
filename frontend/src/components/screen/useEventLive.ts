import { useEffect, useRef, useState } from 'react'
import { COMPLIMENTS, SCREEN_MEMES, coffeeHistory, eventHoursNow } from '../../mocks/hackatumData'
import type { Compliment, ScreenMeme } from '../../mocks/hackatumData'
import { wallLayout } from './wallLayout'

// Simulated activity for the demo: votes come in, coffees get counted, new compliments land on the wall.
// Replace with the backend once phones can post for real.

export type Duel = { winner: string; loser: string; at: number; rose: number }
export type WallItem = Compliment & { slot: number; fresh: boolean }

const K = 24
const expected = (a: number, b: number) => 1 / (1 + 10 ** ((b - a) / 400))
const order = (memes: ScreenMeme[]) => [...memes].sort((a, b) => b.rating - a.rating).map((m) => m.id)

const slotCount = () => wallLayout().slots.length
const initialWall = (): WallItem[] =>
  wallLayout().slots.map((_, slot) => ({ id: `c${slot}`, text: COMPLIMENTS[slot % COMPLIMENTS.length], slot, fresh: false }))

export function useEventLive() {
  const memesRef = useRef(SCREEN_MEMES)
  const [memes, setMemes] = useState(SCREEN_MEMES)
  const [duel, setDuel] = useState<Duel | null>(null)
  const [hours, setHours] = useState(() => coffeeHistory(eventHoursNow()))
  const [wall, setWall] = useState<WallItem[]>(initialWall)
  const [compliments, setCompliments] = useState(214)
  const nextCompliment = useRef(slotCount())

  useEffect(() => {
    const vote = setInterval(() => {
      const all = memesRef.current
      const i = Math.floor(Math.random() * all.length)
      let j = Math.floor(Math.random() * (all.length - 1))
      if (j >= i) j++
      const a = all[i]
      const b = all[j]
      const aWins = Math.random() < 1 / (1 + Math.exp(-(a.humor - b.humor) * 6))
      const [w, l] = aWins ? [a, b] : [b, a]
      const gain = K * (1 - expected(w.rating, l.rating))
      const next = all.map((m) =>
        m.id === w.id
          ? { ...m, rating: m.rating + gain, wins: m.wins + 1, duels: m.duels + 1 }
          : m.id === l.id
            ? { ...m, rating: m.rating - gain, duels: m.duels + 1 }
            : m,
      )
      const rose = order(all).indexOf(w.id) - order(next).indexOf(w.id)
      memesRef.current = next
      setMemes(next)
      setDuel({ winner: w.id, loser: l.id, at: Date.now(), rose })
    }, 1700)

    const coffee = setInterval(() => {
      if (Math.random() < 0.6) setHours((h) => [...h.slice(0, -1), h[h.length - 1] + 1])
    }, 1500)

    const compliment = setInterval(() => {
      const n = nextCompliment.current++
      const slot = n % slotCount()
      const item: WallItem = { id: `c${n}`, text: COMPLIMENTS[n % COMPLIMENTS.length], slot, fresh: true }
      setWall((w) => w.map((it) => (it.slot === slot ? item : { ...it, fresh: false })))
      setCompliments((c) => c + 1)
    }, 6500)

    return () => {
      clearInterval(vote)
      clearInterval(coffee)
      clearInterval(compliment)
    }
  }, [])

  const votes = Math.round(memes.reduce((s, m) => s + m.duels, 0) / 2)
  return { memes, duel, votes, hours, wall, compliments }
}
