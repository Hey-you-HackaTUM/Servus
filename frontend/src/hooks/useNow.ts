import { useEffect, useState } from 'react'

/** The current time, refreshed on a timer, so "2 min ago" and "new" stay true while no new data arrives. */
export function useNow(everyMs: number) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), everyMs)
    return () => clearInterval(timer)
  }, [everyMs])
  return now
}
