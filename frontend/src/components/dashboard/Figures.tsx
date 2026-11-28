import { formatFull, formatNumber } from '../../lib/format'
import { STAIRWAY } from '../../mocks/dashboardData'

/** Sparkline: de-emphasis hue, the latest segment in the accent. */
export function Sparkline({ values, width = 120, height = 36 }: { values: number[]; width?: number; height?: number }) {
  if (values.length < 2) return null
  const max = Math.max(...values)
  const min = Math.min(...values)
  const x = (i: number) => (i / (values.length - 1)) * (width - 6) + 3
  const y = (v: number) => height - 4 - ((v - min) / Math.max(max - min, 1)) * (height - 10)
  const line = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const area = `${line} L${x(values.length - 1)},${height} L${x(0)},${height} Z`
  const last = values.length - 1
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="sparkline" aria-hidden="true">
      <path d={area} className="sparkline-area" />
      <path d={line} className="sparkline-line" />
      <path d={`M${x(last - 1)},${y(values[last - 1])} L${x(last)},${y(values[last])}`} className="sparkline-now" />
      <circle cx={x(last)} cy={y(values[last])} r={3.5} className="sparkline-dot" />
    </svg>
  )
}

/** Stairway to Joy: steps fill the Zugspitze from the valley to the summit. */
export function Summit({ current }: { current: number }) {
  const { target, stations } = STAIRWAY
  const share = Math.min(current / target, 1)
  const top = 12
  const base = 112
  const level = base - share * (base - top)
  const stepsToGo = Math.max(0, Math.round((target - current) / 0.17))
  const mountain =
    'M0 112 L34 84 L52 92 L82 58 L104 72 L132 40 L150 52 L176 24 L190 34 L206 12 L222 30 L240 22 L262 50 L284 44 L312 76 L340 112 Z'

  return (
    <div className="summit">
      <svg viewBox="0 0 340 116" className="summit-svg" role="img" aria-label={`${Math.round(share * 100)} percent of the Zugspitze climbed`}>
        <defs>
          <clipPath id="mountain-clip">
            <path d={mountain} />
          </clipPath>
          <linearGradient id="climb" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b98d5" />
            <stop offset="1" stopColor="#005a9f" />
          </linearGradient>
        </defs>
        <path d={mountain} className="summit-rock" />
        <rect x="0" y={level} width="340" height={base - level + 4} fill="url(#climb)" clipPath="url(#mountain-clip)" />
        <g transform="translate(206 12)" className="summit-flag">
          <line x1="0" y1="0" x2="0" y2="-11" />
          <path d="M0 -11 L11 -7.5 L0 -4 Z" />
        </g>
      </svg>
      <div className="summit-caption">
        <strong>
          {formatFull(current)} m <span>of {formatFull(target)} m Zugspitze</span>
        </strong>
        <span>
          Stairs instead of escalator at {stations} stations · {formatNumber(stepsToGo)} steps to go
        </span>
      </div>
    </div>
  )
}
