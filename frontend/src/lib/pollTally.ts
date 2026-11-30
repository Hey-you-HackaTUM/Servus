/** Votes per answer of a poll, with the visitor's own vote on top, and their sum (at least 1, so shares can be computed). */
export function pollTally(answers: number, votes: number[] | undefined, choice: number | null): { counts: number[]; total: number } {
  const counts = Array.from({ length: answers }, (_, i) => (votes?.[i] ?? 0) + (choice === i ? 1 : 0))
  return { counts, total: Math.max(counts.reduce((a, b) => a + b, 0), 1) }
}
