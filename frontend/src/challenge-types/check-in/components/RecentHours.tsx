import type { CheckInResults } from '../../../api/generated/model'
import { useNow } from '../../../shared/hooks/useNow'
import { CLOCK_MS, thisHour } from '../lib/hourBars'
import '../check-in.css'

const SHOWN = 12

type Props = {
  title: string
  results: CheckInResults
  unit: string // what a bar counts, in the plural: "coffees"
}

/** The newest twelve hours as small bars, for a narrow column. */
export function RecentHours({ title, results, unit }: Props) {
  const running = thisHour(results, useNow(CLOCK_MS)) !== null
  const recent = results.hours.slice(-SHOWN)
  const peak = Math.max(...recent, 1)
  return (
    <section className="po-hours" aria-label={`${unit} per hour, ${recent.length} hours`}>
      <h2 className="po-sub">{title}</h2>
      <div className="po-bars">
        {/* a challenge that has just begun keeps the room of the hours before it, so its bars are not huge */}
        {Array.from({ length: SHOWN - recent.length }, (_, i) => (
          <i key={i} />
        ))}
        {recent.map((count, i) => (
          <span key={i} className={running && i === recent.length - 1 ? 'is-now' : ''} style={{ height: `${Math.max(4, (count / peak) * 100)}%` }} title={`${count} ${unit}`} />
        ))}
      </div>
      <div className="po-bars-axis">
        <span>{SHOWN} h earlier</span>
        <span>{running ? 'now' : 'the last hour'}</span>
      </div>
    </section>
  )
}
