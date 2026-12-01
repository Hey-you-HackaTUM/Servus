import { maplibreGL } from '@maplibre/maplibre-gl-leaflet'
import { setWorkerUrl } from 'maplibre-gl'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import { MAP_ATTRIBUTION, MAP_STYLE } from '../../lib/mapStyle'

// MapLibre 6 ships its worker as a separate module; Vite bundles it and gives us the URL.
setWorkerUrl(maplibreWorkerUrl)

const DATA_ATTRIBUTION = 'Open data: Landeshauptstadt München (dl-de/by-2.0)'

/** Vector basemap rendered by MapLibre inside Leaflet, so all Leaflet markers keep working. */
export function VectorBasemap() {
  const map = useMap()
  useEffect(() => {
    const layer = maplibreGL({ style: MAP_STYLE, attributionControl: false })
    layer.addTo(map)
    map.attributionControl?.addAttribution(MAP_ATTRIBUTION)
    map.attributionControl?.addAttribution(DATA_ATTRIBUTION)
    return () => {
      layer.remove()
      map.attributionControl?.removeAttribution(MAP_ATTRIBUTION)
      map.attributionControl?.removeAttribution(DATA_ATTRIBUTION)
    }
  }, [map])
  return null
}
