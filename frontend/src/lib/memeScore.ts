// How the meme battle is ranked, and the number people see: one and the same, so the order is easy to follow.
//
// Score = share of duels won, where every meme starts with 2 wins and 2 losses. A meme that won its only duel
// gets 60 (not 100); with more duels the score moves towards its real win share. So luck in the first duels
// doesn't put a meme on top, and a higher score always means a higher place.

type Duels = { id: string; wins: number; duels: number }

const HEAD_START = 2 // virtual wins and virtual losses

const exact = (m: Duels) => (m.wins + HEAD_START) / (m.duels + 2 * HEAD_START)

/** 0–100, shown next to every meme. */
export const memeScore = (m: Duels) => Math.round(exact(m) * 100)

/** Best first; on a tie the meme with more duels (more certain), then a stable order. */
export function rankMemes<T extends Duels>(memes: T[]): T[] {
  return [...memes].sort((a, b) => exact(b) - exact(a) || b.duels - a.duels || a.id.localeCompare(b.id))
}

/** "won 20 of 30" */
export const duelRecord = (m: Duels) => (m.duels ? `won ${m.wins} of ${m.duels}` : 'no duels yet')
