import { useState } from 'react'
import type { CheckInResults } from '../../../api/generated/model'
import { useNow } from '../../../shared/hooks/useNow'
import { formatFull } from '../../../shared/lib/format'
import { CLOCK_MS, sinceLabel, thisHour } from '../lib/hourBars'
import '../check-in.css'

type Props = {
  label: string
  results: CheckInResults
  unit?: string // what is counted, shown under the number; left out where the label says it already
}

/** The count as the one big number of a screen, with a note that pops up when it grows and says by how much. */
export function BigCount({ label, results, unit }: Props) {
  const now = useNow(CLOCK_MS)
  const running = thisHour(results, now)
  // what the count was before, to say by how much it grew (a tap can count more than one, and several can arrive together)
  const [seen, setSeen] = useState({ total: results.total, grew: 0 })
  if (seen.total !== results.total) setSeen({ total: results.total, grew: results.total - seen.total })
  return (
    <>
      <p className="cc-label">{label}</p>
      <div className="cc-count">
        <div className="cc-number">{formatFull(results.total)}</div>
        {seen.grew > 0 && (
          <span key={results.total} className="cc-plus" aria-hidden="true">
            +{formatFull(seen.grew)}
          </span>
        )}
      </div>
      {unit && <p className="cc-unit">{unit}</p>}
      <p className="sc-sub">
        since {sinceLabel(results.since, now)}
        {running !== null && (
          <>
            {' '}
            · <strong>+{formatFull(running)}</strong> this hour
          </>
        )}
      </p>
    </>
  )
}
