import type { TextAnswerResponse } from '../../../../../api/generated/model'

/**
 * Which compliment sits in which bubble of the wall. Every compliment has a fixed bubble (by its id),
 * so the wall does not reshuffle when a new one arrives: it takes over the bubble of an older one.
 * `newestFirst`: the compliments as the backend lists them. Returns one entry per bubble, undefined for an empty one.
 */
export function wallSlots(newestFirst: TextAnswerResponse[], bubbles: number): (TextAnswerResponse | undefined)[] {
  const placed: (TextAnswerResponse | undefined)[] = Array.from({ length: bubbles }, () => undefined)
  // oldest first, so a newer compliment replaces an older one
  for (const answer of [...newestFirst].reverse()) placed[answer.id % bubbles] = answer
  return placed
}
