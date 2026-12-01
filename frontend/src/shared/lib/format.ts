const full = new Intl.NumberFormat('en')

/** 1,284: a whole number with separators. */
export function formatFull(value: number) {
  return full.format(Math.round(value))
}

/** "just now", "5 min ago", "3 h ago", and from the third day on "3 d ago". */
export function timeAgo(timestamp: number, now: number) {
  const seconds = Math.max(0, Math.round((now - timestamp) / 1000))
  if (seconds < 45) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  return hours < 48 ? `${hours} h ago` : `${Math.round(hours / 24)} d ago`
}
