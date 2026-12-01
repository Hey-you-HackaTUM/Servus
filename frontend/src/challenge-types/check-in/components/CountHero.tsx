import type { CheckInResults } from '../../../api/generated/model'
import { useNow } from '../../../shared/hooks/useNow'
import { formatFull } from '../../../shared/lib/format'
import { CLOCK_MS, thisHour } from '../lib/hourBars'
import '../check-in.css'

/** The count in a narrow column: the number, what it counts, and the hour that is running. */
export function CountHero({ label, results }: { label: string; results: CheckInResults }) {
  const running = thisHour(results, useNow(CLOCK_MS))
  return (
    <div className="po-hero">
      <strong>{formatFull(results.total)}</strong>
      <span>{label}</span>
      {running !== null && (
        <small>
          <i className="po-dot" /> +{formatFull(running)} this hour
        </small>
      )}
    </div>
  )
}
