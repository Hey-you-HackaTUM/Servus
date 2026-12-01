import type { CheckInResults } from '../../../api/generated/model'
import { useNow } from '../../../shared/hooks/useNow'
import { CLOCK_MS, barStart, thisHour } from '../lib/hourBars'
import '../check-in.css'

function barPath(x: number, y: number, w: number, h: number, radius: number) {
  const r = Math.max(0, Math.min(radius, w / 2, h))
  return `M${x} ${y + h} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h} Z`
}

const FEWEST_BANDS = 12 // a challenge that has just begun gets bars of a sensible width, not one huge block

type Props = {
  chart: Pick<CheckInResults, 'since' | 'hours'> // one bar per hour from `since` on
  unit: string // what a bar counts, in the plural: "coffees"
  spike?: { hour: number; note: (count: number) => string } // the busiest bar at this hour of the day is pointed out
}

/** Check-ins per hour for the big screen; the hour that is running stands out. */
export function HourChart({ chart, unit, spike }: Props) {
  const { since, hours } = chart
  const running = thisHour(chart, useNow(CLOCK_MS)) !== null
  const W = 1040
  const H = 290
  const top = 40
  const base = 250
  const n = hours.length
  const max = Math.max(...hours, 1)
  const band = W / Math.max(n, FEWEST_BANDS)
  const barW = Math.max(4, band - 3)
  const y = (v: number) => base - (v / max) * (base - top)
  const hourOf = (i: number) => barStart(since, i).getHours()
  const label = (i: number) => `${barStart(since, i).toLocaleDateString('en', { weekday: 'short' })} ${String(hourOf(i)).padStart(2, '0')}:00`
  const now = running ? n - 1 : -1
  const spikeAt = spike ? hours.reduce((best, v, i) => (hourOf(i) === spike.hour && (best < 0 || v > hours[best]) ? i : best), -1) : -1

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cc-chart" role="img" aria-label={`${unit} per hour since ${label(0)}, ${n} hours`}>
      {hours.map((v, i) => (
        <path key={i} d={barPath(i * band + (band - barW) / 2, y(v), barW, base - y(v), 4)} className={i === now ? 'is-now' : i === spikeAt ? 'is-spike' : ''}>
          <title>{`${label(i)} · ${v} ${unit}`}</title>
        </path>
      ))}
      <line x1={0} x2={W} y1={base + 1} y2={base + 1} className="cc-axis" />
      {hours.map((_, i) =>
        hourOf(i) % 12 === 0 ? (
          <g key={`t${i}`}>
            <line x1={i * band} x2={i * band} y1={base + 2} y2={base + 10} className="cc-axis" />
            <text x={i * band + 4} y={H - 10} className="cc-tick">
              {label(i)}
            </text>
          </g>
        ) : null,
      )}
      {spike && spikeAt >= 0 && spikeAt !== now && hours[spikeAt] > 0 && (
        <text x={spikeAt * band + band / 2} y={y(hours[spikeAt]) - 12} textAnchor="middle" className="cc-note">
          {spike.note(hours[spikeAt])}
        </text>
      )}
      {running && (
        <text x={now * band + band} y={y(hours[now]) - 12} textAnchor="end" className="cc-note cc-note--now">
          now
        </text>
      )}
    </svg>
  )
}
