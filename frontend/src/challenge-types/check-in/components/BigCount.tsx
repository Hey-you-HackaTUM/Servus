import type { CheckInResults } from '../../../api/generated/model'
import { useNow } from '../../../shared/hooks/useNow'
import { formatFull } from '../../../shared/lib/format'
import { CLOCK_MS, sinceLabel, thisHour } from '../lib/hourBars'
import '../check-in.css'

/** The count as the one big number of a screen, with the +1 that pops up when it grows. */
export function BigCount({ label, results }: { label: string; results: CheckInResults }) {
  const now = useNow(CLOCK_MS)
  const running = thisHour(results, now)
  return (
    <>
      <p className="cc-label">{label}</p>
      <div className="cc-count">
        <div className="cc-number">{formatFull(results.total)}</div>
        <span key={results.total} className="cc-plus" aria-hidden="true">
          +1
        </span>
      </div>
      <p className="sc-sub">
        since {sinceLabel(results.since, now)}
        {running !== null && (
          <>
            {' '}
            · <strong>+{running}</strong> this hour
          </>
        )}
      </p>
    </>
  )
}
