import type { TextAnswerResponse } from '../../../api/generated/model'
import { useNow } from '../../../shared/hooks/useNow'

const CLOCK_MS = 1000

/** The ids of the answers that became public less than `freshMs` ago: they pop in as new, and stop being new by themselves. */
export function useJustApproved(answers: TextAnswerResponse[], freshMs: number): Set<number> {
  const now = useNow(CLOCK_MS)
  return new Set(answers.filter((answer) => now - Date.parse(answer.approvedAt) < freshMs).map((answer) => answer.id))
}
