import { useMapEvents } from 'react-leaflet'
import type { LatLng } from '../../../../shared/lib/geo'

/** While a place is being picked, a click on the map says where. */
export function PickHandler({ active, onPick }: { active: boolean; onPick: (p: LatLng) => void }) {
  useMapEvents({
    click(e) {
      if (active) onPick([e.latlng.lat, e.latlng.lng])
    },
  })
  return null
}
