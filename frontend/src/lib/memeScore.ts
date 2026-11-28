// How the meme battle is ranked, in words anyone can follow:
// the higher the share of duels won, the higher the place. A meme joins the ranking after a few duels,
// so one lucky first duel (1 of 1 = 100 %) can't put it on top. Until then it is shown as "new".

type Duels = { id: string; wins: number; duels: number }

export const MIN_DUELS = 5

const share = (m: Duels) => (m.duels ? m.wins / m.duels : 0)

/** The win share people see, 0–100. */
export const winPercent = (m: Duels) => Math.round(share(m) * 100)

/** Has had enough duels to be ranked. */
export const isRanked = (m: Duels) => m.duels >= MIN_DUELS

/** Ranked memes first (best win share first, more duels breaks a tie), then the new ones. */
export function rankMemes<T extends Duels>(memes: T[]): T[] {
  return [...memes].sort(
    (a, b) => Number(isRanked(b)) - Number(isRanked(a)) || share(b) - share(a) || b.duels - a.duels || a.id.localeCompare(b.id),
  )
}

/** "won 20 of 30", or for new memes "new · 2 duels" */
export const duelRecord = (m: Duels) =>
  isRanked(m) ? `won ${m.wins} of ${m.duels}` : `new · ${m.duels} ${m.duels === 1 ? 'duel' : 'duels'}`

export const RANKING_RULE = `Ranked by share of duels won. A meme joins the ranking after ${MIN_DUELS} duels.`
