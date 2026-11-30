import { useEffect, useState } from 'react'
import type { OpenData } from '../lib/openData'

/** Loads the open-data snapshots once. Until they are there (or if they fail), the lists are empty. */
export function useOpenData(): OpenData {
  const [data, setData] = useState<OpenData>({ districts: null, ratschbankerl: [], fountains: [] })

  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetch('/data/stadtbezirke.geojson').then((r) => r.json()),
      fetch('/data/ratschbankerl.json').then((r) => r.json()),
      fetch('/data/trinkbrunnen.json').then((r) => r.json()),
    ])
      .then(([districts, ratschbankerl, fountains]) => {
        if (!cancelled) setData({ districts, ratschbankerl: ratschbankerl.points, fountains: fountains.points })
      })
      .catch(() => {
        /* map still works without open data */
      })
    return () => {
      cancelled = true
    }
  }, [])

  return data
}
