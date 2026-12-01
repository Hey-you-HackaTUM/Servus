// Which answers are new on a screen that stays open. An answer shows up when it is approved, which can be
// long after it was written, so its own time does not say that. What counts is when the screen first saw it.

/** By answer id: when the screen first saw it; 0 for everything that was already there when the screen opened. */
export type FirstSeen = ReadonlyMap<number, number>

/** The record with the ids it does not know yet. The same record if there are none, so nothing is drawn again. */
export function withArrivals(seen: FirstSeen | null, ids: number[], now: number): FirstSeen {
  const unknown = ids.filter((id) => !seen?.has(id))
  if (seen !== null && unknown.length === 0) return seen
  const at = seen === null ? 0 : now
  return new Map([...(seen ?? []), ...unknown.map((id): [number, number] => [id, at])])
}

/** The ids that arrived less than `freshMs` ago. */
export function freshIds(seen: FirstSeen | null, now: number, freshMs: number): Set<number> {
  return new Set([...(seen ?? [])].filter(([, at]) => now - at < freshMs).map(([id]) => id))
}
