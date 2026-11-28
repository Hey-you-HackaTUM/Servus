import type { FeatureCollection, MultiPolygon } from 'geojson'
import { useEffect, useState } from 'react'

// Static snapshots of City of Munich open data, created by backend/scripts/fetch_open_data.py.

export type DistrictProps = { id: string; name: string }
export type OpenPoint = { name: string; lat: number; lng: number; district?: string }

export type OpenData = {
  districts: FeatureCollection<MultiPolygon, DistrictProps> | null
  ratschbankerl: OpenPoint[]
  fountains: OpenPoint[]
}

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
