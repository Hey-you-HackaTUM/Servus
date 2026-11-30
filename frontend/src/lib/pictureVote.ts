// "This or that" over a set of pictures, for the demo quests: every vote moves two ratings (Elo), and the
// pictures a person has seen least come up first.

import type { MemeEntry } from '../domain/quest'

const K = 32 // how far one vote moves a rating at most
const SPREAD = 400 // rating difference at which the stronger picture is expected to win ten times out of eleven

/** The chance (0–1) that a picture with `rating` wins against one rated `against`. */
export function expectedWin(rating: number, against: number): number {
  return 1 / (1 + 10 ** ((against - rating) / SPREAD))
}

/** The pictures after a vote: the winner gains what the loser loses, more so for a surprise; both were seen once more. */
export function afterVote(entries: MemeEntry[], winner: MemeEntry, loser: MemeEntry): MemeEntry[] {
  const shift = K * (1 - expectedWin(winner.rating, loser.rating))
  return entries.map((e) =>
    e.id === winner.id ? { ...e, rating: e.rating + shift, seen: e.seen + 1 } : e.id === loser.id ? { ...e, rating: e.rating - shift, seen: e.seen + 1 } : e,
  )
}

/** The next two pictures this person has not been shown yet: least seen first, so new uploads get votes quickly. */
export function nextPair(entries: MemeEntry[], shown: string[]): [MemeEntry, MemeEntry] | null {
  const fresh = entries.filter((e) => !shown.includes(e.id)).sort((a, b) => a.seen - b.seen || b.rating - a.rating)
  return fresh.length >= 2 ? [fresh[0], fresh[1]] : null
}

/** The best-rated pictures, best first. */
export function topRated(entries: MemeEntry[], count: number): MemeEntry[] {
  return [...entries].sort((a, b) => b.rating - a.rating).slice(0, count)
}
