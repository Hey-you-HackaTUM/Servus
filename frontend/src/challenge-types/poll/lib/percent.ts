/** The share of the votes in whole percent; 0 while nobody has voted. */
export function percent(votes: number, total: number): number {
  return total > 0 ? Math.round((votes / total) * 100) : 0
}
