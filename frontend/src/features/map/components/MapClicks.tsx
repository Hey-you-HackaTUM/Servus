import { useMapEvents } from 'react-leaflet'
import type { Place } from '../../../api/generated/model'

/** Tells where on the open map someone clicked. A click on a marker is the marker's own and does not arrive here. */
export function MapClicks({ onClick }: { onClick: (place: Place) => void }) {
  useMapEvents({
    click(event) {
      const { lat, lng } = event.latlng.wrap() // the map repeats sideways; the place is the one on the real globe
      onClick({ latitude: lat, longitude: lng })
    },
  })
  return null
}
