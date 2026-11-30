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
