import { useCallback, useEffect, useRef } from 'react'

/** setTimeout for a component: whatever is still waiting when the component goes away is cancelled. */
export function useLater() {
  const waiting = useRef(new Set<ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const timers = waiting.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  return useCallback((run: () => void, ms: number) => {
    const timer = setTimeout(() => {
      waiting.current.delete(timer)
      run()
    }, ms)
    waiting.current.add(timer)
  }, [])
}
