import { useCallback, useEffect, useState } from 'react'

/** Loads data now and then every `intervalMs`. Keeps the last good value if a request fails. */
export function usePolling<T>(load: () => Promise<T>, intervalMs = 4000) {
  const [data, setData] = useState<T | null>(null)
  const [offline, setOffline] = useState(false)

  const refresh = useCallback(
    () =>
      load()
        .then((next) => {
          setData(next)
          setOffline(false)
        })
        .catch(() => setOffline(true)),
    [load],
  )

  useEffect(() => {
    refresh()
    const timer = setInterval(refresh, intervalMs)
    return () => clearInterval(timer)
  }, [refresh, intervalMs])

  return { data, offline, refresh }
}
