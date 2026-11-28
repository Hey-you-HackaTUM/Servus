// How the meme battle is ranked: by Wilson score, the standard way to rank by a share when some items
// have far fewer votes than others. It is the lower bound of the 95 % confidence interval of the share
// of duels won: the win share we can be fairly sure of. Few duels mean a low score (2 of 2 = 34),
// many duels make it count (30 of 40 = 60). The score is also the number people see, so the order
// always matches it.

type Duels = { id: string; wins: number; duels: number }

const Z = 1.96 // 95 % confidence

function wilson({ wins, duels }: Duels) {
  if (!duels) return 0
  const p = wins / duels
  const z2 = Z * Z
  return (p + z2 / (2 * duels) - Z * Math.sqrt((p * (1 - p)) / duels + z2 / (4 * duels * duels))) / (1 + z2 / duels)
}

/** 0–100, shown next to every meme. */
export const memeScore = (m: Duels) => Math.round(wilson(m) * 100)

/** Best first; on a tie the meme with more duels, then a stable order. */
export function rankMemes<T extends Duels>(memes: T[]): T[] {
  return [...memes].sort((a, b) => wilson(b) - wilson(a) || b.duels - a.duels || a.id.localeCompare(b.id))
}

/** "won 30 of 40" */
export const duelRecord = (m: Duels) => (m.duels ? `won ${m.wins} of ${m.duels}` : 'no duels yet')
