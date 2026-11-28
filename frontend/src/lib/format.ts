const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
const full = new Intl.NumberFormat('en')

/** 1,284 below 10,000, then 12.9K / 1.2M. */
export function formatNumber(value: number) {
  return Math.abs(value) < 10000 ? full.format(Math.round(value)) : compact.format(value)
}

export function formatFull(value: number) {
  return full.format(Math.round(value))
}

export function formatPercent(part: number, whole: number) {
  return whole > 0 ? `${Math.round((part / whole) * 100)} %` : '–'
}

export function timeAgo(timestamp: number, now: number) {
  const seconds = Math.max(0, Math.round((now - timestamp) / 1000))
  if (seconds < 45) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  return `${Math.round(minutes / 60)} h ago`
}
