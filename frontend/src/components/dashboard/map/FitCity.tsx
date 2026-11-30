import L from 'leaflet'
import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import type { OpenData } from '../../../lib/openData'

/** Turning the zones on shows the whole city. */
export function FitCity({ active, data }: { active: boolean; data: OpenData['districts'] }) {
  const map = useMap()
  useEffect(() => {
    if (active && data) map.flyToBounds(L.geoJSON(data).getBounds(), { padding: [24, 24], duration: 0.7 })
  }, [active, data, map])
  return null
}
