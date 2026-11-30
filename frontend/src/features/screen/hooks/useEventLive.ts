// Live data for the event screen, fetched from the backend every few seconds.

import { useGetCoffee, useGetCompliments, useGetMemeBoard } from '../../../api/generated/challenges/challenges'
import type { Compliment, Duel as ApiDuel, Meme } from '../../../api/generated/model'
import { POLL_FAST_MS } from '../../../api/polling'
import { useNow } from '../../../shared/hooks/useNow'
import { wallLayout } from '../../compliments/lib/wallLayout'

export type Duel = ApiDuel
export type ScreenMeme = Meme
export type WallItem = Compliment & { slot: number; fresh: boolean }

const FRESH_MS = 12_000 // a new compliment pops in
const DUEL_MS = 60_000 // after this, a duel is no longer "just now"

/** A stable place per compliment, so the wall doesn't reshuffle when a new one arrives. */
function layOut(items: Compliment[], now: number): WallItem[] {
  const slots = wallLayout().slots.length
  const bySlot = new Map<number, WallItem>()
  // oldest first: a newer compliment takes over the place of an older one
  for (const item of [...items].reverse()) {
    const slot = Number(item.id.replace(/\D/g, '')) % slots
    bySlot.set(slot, { ...item, slot, fresh: now - item.created_at < FRESH_MS })
  }
  return [...bySlot.values()]
}

export function useEventLive() {
  const options = { query: { refetchInterval: POLL_FAST_MS, refetchIntervalInBackground: true } }
  const memes = useGetMemeBoard(options)
  const coffee = useGetCoffee(options)
  const compliments = useGetCompliments(options)
  const now = useNow(POLL_FAST_MS)

  const duel = memes.data?.last_duel
  return {
    memes: memes.data?.memes ?? [],
    duel: duel && now - duel.at < DUEL_MS ? duel : null,
    votes: memes.data?.votes ?? 0,
    hours: coffee.data?.hours ?? [0],
    wall: layOut(compliments.data?.items ?? [], now),
    compliments: compliments.data?.total ?? 0,
  }
}
