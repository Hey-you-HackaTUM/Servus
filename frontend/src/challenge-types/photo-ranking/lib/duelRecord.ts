import type { PhotoResponse } from '../../../api/generated/model'

/** "won 30 of 40": what stands behind a photo's score. */
export function duelRecord({ wins, duels }: Pick<PhotoResponse, 'wins' | 'duels'>): string {
  return duels ? `won ${wins} of ${duels}` : 'no duels yet'
}
