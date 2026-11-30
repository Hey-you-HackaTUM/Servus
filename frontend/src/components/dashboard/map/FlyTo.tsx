import { useEffect, useRef } from 'react'
import { useMap } from 'react-leaflet'
import type { MapFocus } from '../QuestMap'

/** Flies the map to a place when asked to. */
export function FlyTo({ focus }: { focus: MapFocus | null }) {
  const map = useMap()
  const latest = useRef(focus)
  useEffect(() => {
    latest.current = focus
  })
  const focusKey = focus?.key
  // Fly only when a new focus is requested, not on every render.
  useEffect(() => {
    const target = latest.current
    if (focusKey === undefined || !target) return
    map.flyTo(target.position, Math.max(map.getZoom(), 14), { duration: 0.7 })
  }, [focusKey, map])
  return null
}
