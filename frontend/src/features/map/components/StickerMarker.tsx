import L from 'leaflet'
import type { Marker as LeafletMarker } from 'leaflet'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Marker } from 'react-leaflet'
import type { ChallengeResponse, Place } from '../../../api/generated/model'
import { typeInfo } from '../../challenges/lib/challengeTypes'
import { scanCount, shortAddress } from '../../stickers/lib/stickerText'
import type { PlacedSticker } from '../lib/placed'
import { stickerStatus } from '../lib/stickerStatus'
import { StickerPin } from './StickerPin'

const PIN_SIZE = 44

type Props = {
  sticker: PlacedSticker
  challenge: ChallengeResponse | undefined // the one it opens; undefined while the list does not have it
  mostScans: number // of the most scanned sticker, at least 1
  look: 'normal' | 'picked' | 'dimmed'
  onPick: () => void
  onMove: (place: Place) => void // dragged somewhere else; only the picked marker can be dragged
}

/** A sticker where it hangs. Pointing at it tells what it opens, its note and its scans; a click picks it. */
export function StickerMarker({ sticker, challenge, mostScans, look, onPick, onMove }: Props) {
  // Leaflet wants a marker's look as an element of its own. The pin is drawn into that element like any
  // other component, so it stays in the page while what it shows changes.
  const [box] = useState(() => document.createElement('div'))
  const [icon] = useState(() => L.divIcon({ html: box, className: 'pin-wrap', iconSize: [PIN_SIZE, PIN_SIZE], iconAnchor: [PIN_SIZE / 2, PIN_SIZE / 2] }))
  const type = challenge ? typeInfo(challenge.type) : null
  const status = stickerStatus(sticker, challenge)

  return (
    <Marker
      position={[sticker.place.latitude, sticker.place.longitude]}
      icon={icon}
      draggable={look === 'picked'}
      riseOnHover
      zIndexOffset={look === 'picked' ? 1000 : 0}
      eventHandlers={{
        click: onPick,
        dragend: (event) => {
          const { lat, lng } = (event.target as LeafletMarker).getLatLng().wrap()
          onMove({ latitude: lat, longitude: lng })
        },
      }}
    >
      {createPortal(
        <StickerPin
          icon={type?.icon ?? 'pin'}
          working={status.working}
          share={sticker.scans / mostScans}
          look={look}
          title={challenge?.title ?? sticker.challengeSlug}
          lines={look === 'picked' ? ['Drag to move'] : [`${type?.label ?? 'Challenge'} · ${status.label}`, `${sticker.label || shortAddress(sticker)} · ${scanCount(sticker.scans)}`]}
        />,
        box,
      )}
    </Marker>
  )
}
