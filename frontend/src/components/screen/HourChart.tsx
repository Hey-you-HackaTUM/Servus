import { EVENT_START } from '../../domain/hackatum'

function barPath(x: number, y: number, w: number, h: number, radius: number) {
  const r = Math.max(0, Math.min(radius, w / 2, h))
  return `M${x} ${y + h} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h} Z`
}

/** Coffees per hour since the event started; the current hour and the busiest 3 AM hour stand out. */
export function HourChart({ hours }: { hours: number[] }) {
  const W = 1040
  const H = 290
  const top = 40
  const base = 250
  const n = hours.length
  const max = Math.max(...hours, 1)
  const band = W / n
  const barW = Math.max(4, band - 3)
  const y = (v: number) => base - (v / max) * (base - top)
  const at = (i: number) => new Date(EVENT_START.getTime() + i * 3_600_000)
  const hourOf = (i: number) => at(i).getHours()
  const label = (i: number) => `${at(i).toLocaleDateString('en', { weekday: 'short' })} ${String(hourOf(i)).padStart(2, '0')}:00`
  const now = n - 1
  // the funniest bar: the busiest 3 AM hour
  const spike = hours.reduce((best, v, i) => (hourOf(i) === 3 && (best < 0 || v > hours[best]) ? i : best), -1)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cc-chart" role="img" aria-label={`Coffees per hour since Friday 18:00, ${n} hours`}>
      {hours.map((v, i) => (
        <path key={i} d={barPath(i * band + (band - barW) / 2, y(v), barW, base - y(v), 4)} className={i === now ? 'is-now' : i === spike ? 'is-spike' : ''}>
          <title>{`${label(i)} · ${v} coffees`}</title>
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
      {spike >= 0 && spike !== now && hours[spike] > 0 && (
        <text x={spike * band + band / 2} y={y(hours[spike]) - 12} textAnchor="middle" className="cc-note">
          3 AM: {hours[spike]} cups
        </text>
      )}
      <text x={now * band + band} y={y(hours[now]) - 12} textAnchor="end" className="cc-note cc-note--now">
        now
      </text>
    </svg>
  )
}
