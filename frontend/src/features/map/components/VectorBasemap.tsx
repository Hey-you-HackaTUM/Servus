import { maplibreGL } from '@maplibre/maplibre-gl-leaflet'
import { setWorkerUrl } from 'maplibre-gl'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import { MAP_ATTRIBUTION, MAP_STYLE } from '../lib/mapStyle'

// MapLibre draws the tiles in a worker; its file is served by us, like the rest of the desk
setWorkerUrl(maplibreWorkerUrl)

/** The base map: vector tiles in our own colours (lib/mapStyle.ts), drawn by MapLibre GL inside the Leaflet map. */
export function VectorBasemap() {
  const map = useMap()

  useEffect(() => {
    const layer = maplibreGL({ style: MAP_STYLE, attributionControl: false })
    layer.addTo(map)
    map.attributionControl?.setPrefix(false) // Leaflet's own credit, with a flag in it; ours names Leaflet too
    map.attributionControl?.addAttribution(MAP_ATTRIBUTION)
    return () => {
      layer.remove()
      map.attributionControl?.removeAttribution(MAP_ATTRIBUTION)
    }
  }, [map])

  return null
}
