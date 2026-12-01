import { useState } from 'react'
import { useNow } from '../../../shared/hooks/useNow'
import { freshIds, withArrivals } from '../lib/arrivals'
import type { FirstSeen } from '../lib/arrivals'

const CLOCK_MS = 1000

/** The answers that arrived while this screen was open, less than `freshMs` ago: they pop in as new. */
export function useArrivals(ids: number[], freshMs: number): Set<number> {
  const now = useNow(CLOCK_MS)
  const [seen, setSeen] = useState<FirstSeen | null>(null)
  const known = withArrivals(seen, ids, now)
  if (known !== seen) setSeen(known) // remembered for the next time the answers are drawn
  return freshIds(known, now, freshMs)
}
