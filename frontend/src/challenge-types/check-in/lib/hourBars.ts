// The chart of a check-in challenge: one bar per hour from `since` on. The bars end with the hour that is
// running, or with the challenge's last hour once it is over.

import type { CheckInResults } from '../../../api/generated/model'

type Chart = Pick<CheckInResults, 'since' | 'hours'>

const HOUR_MS = 3_600_000

/** How often a page looks at the clock again: an hour ends without new data arriving. */
export const CLOCK_MS = 30_000

/** When the bar at `index` begins. */
export function barStart(since: string, index: number): Date {
  return new Date(Date.parse(since) + index * HOUR_MS)
}

/** The check-ins of the hour that is running right now; null once the chart has ended. */
export function thisHour({ since, hours }: Chart, now: number): number | null {
  return now < barStart(since, hours.length).getTime() ? hours[hours.length - 1] : null
}

/** The newest `count` bars as a chart of their own, for a challenge that has been running for a long time. */
export function newestBars({ since, hours }: Chart, count: number): Chart {
  const skipped = Math.max(hours.length - count, 0)
  return { since: barStart(since, skipped).toISOString(), hours: hours.slice(skipped) }
}

const WEEKDAY_MS = 6 * 24 * HOUR_MS

/**
 * "Friday 18:00" for a start in the last days, "27 Nov 2026" for one further back (a weekday alone would not say which).
 * `timeZone`: the reader's own unless given.
 */
export function sinceLabel(since: string, now: number, timeZone?: string): string {
  const start = new Date(since)
  if (now - start.getTime() > WEEKDAY_MS) return start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone })
  const weekday = start.toLocaleDateString('en-GB', { weekday: 'long', timeZone })
  return `${weekday} ${start.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone })}`
}
