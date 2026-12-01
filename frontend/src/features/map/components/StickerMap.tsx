import L from 'leaflet'
import type { Map as LeafletMap } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useRef, useState } from 'react'
import { MapContainer, ZoomControl } from 'react-leaflet'
import { useNavigate, useSearchParams } from 'react-router'
import type { ChallengeResponse, Place, StickerResponse } from '../../../api/generated/model'
import { TRY_AGAIN } from '../../../shared/lib/messages'
import { Icon } from '../../../shared/ui/Icon'
import { mapPath, pickedCode } from '../../stickers/lib/mapPath'
import { shortAddress } from '../../stickers/lib/stickerText'
import { useStickerPlaces } from '../hooks/useStickerPlaces'
import { isPlaced } from '../lib/placed'
import { AddressSearch } from './AddressSearch'
import { MapClicks } from './MapClicks'
import { StickerCard } from './StickerCard'
import { StickerMarker } from './StickerMarker'
import { UnplacedStickers } from './UnplacedStickers'
import { VectorBasemap } from './VectorBasemap'
import '../../../styles/map.css'

const CLOSE_UP = 16 // the zoom for looking at one place: streets and houses
const WHOLE_WORLD = { center: [25, 10] as [number, number], zoom: 2.5 } // where the map starts while no sticker has a place
const NEAR_FROM = 9 // from this zoom on, the middle of the map says where a search is meant
const FLIGHT = { duration: 0.7 }
// the boxes on the left cover part of the map; the first view keeps the markers clear of them
const CLEAR_OF_BOXES = { paddingTopLeft: [420, 90] as [number, number], paddingBottomRight: [90, 90] as [number, number], maxZoom: CLOSE_UP }

type Props = { stickers: StickerResponse[]; challenges: ChallengeResponse[] }

/**
 * The desk's map: every sticker where it hangs. A marker tells what its sticker opens; picking it shows the
 * rest and lets it be moved or taken off. Stickers without a place wait in a list and are put on the map
 * with a click or by searching an address.
 */
export function StickerMap({ stickers, challenges }: Props) {
  const map = useRef<LeafletMap>(null)
  const navigate = useNavigate()
  const [search] = useSearchParams()
  const [moving, setMoving] = useState<string | null>(null) // code of a placed sticker that is being put somewhere else
  const [lost, setLost] = useState(false) // the browser did not tell where we are
  const places = useStickerPlaces()

  const challengeOf = new Map(challenges.map((challenge) => [challenge.slug, challenge]))
  const placed = stickers.filter(isPlaced)
  const picked = stickers.find((sticker) => sticker.code === pickedCode(search)) ?? null
  // a picked sticker without a place has nothing to show yet: picking it means placing it
  const placing = picked !== null && (!isPlaced(picked) || moving === picked.code)
  const mostScans = Math.max(1, ...stickers.map((sticker) => sticker.scans))

  // The first view is decided once: the picked sticker, else all stickers that have a place, else the whole world.
  const [firstView] = useState(() => {
    if (picked !== null && isPlaced(picked)) return { center: [picked.place.latitude, picked.place.longitude] as [number, number], zoom: CLOSE_UP }
    if (placed.length === 0) return WHOLE_WORLD
    return { bounds: L.latLngBounds(placed.map(({ place }) => [place.latitude, place.longitude])), boundsOptions: CLEAR_OF_BOXES }
  })

  const pick = (code: string | null) => {
    setMoving(null)
    void navigate(code === null ? '/' : mapPath(code), { replace: true })
  }
  const flyTo = ({ latitude, longitude }: Place) => map.current?.flyTo([latitude, longitude], Math.max(map.current.getZoom(), CLOSE_UP), FLIGHT)
  const lookingAt = (): Place | null => {
    const shown = map.current
    if (shown === null || shown.getZoom() < NEAR_FROM) return null
    const { lat, lng } = shown.getCenter().wrap()
    return { latitude: lat, longitude: lng }
  }
  const putPicked = (place: Place) => {
    if (picked === null) return
    places.put(picked.code, place)
    setMoving(null)
  }
  const whereAmI = () =>
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLost(false)
        flyTo(coords)
      },
      () => setLost(true),
    )

  return (
    <section className={`mapzone ${placing ? 'is-placing' : ''}`} aria-label="Map of the stickers">
      <MapContainer ref={map} {...firstView} minZoom={2} zoomSnap={0.25} zoomDelta={0.5} zoomControl={false} worldCopyJump className="sticker-map">
        <VectorBasemap />
        {placed.map((sticker) => (
          <StickerMarker
            key={sticker.code}
            sticker={sticker}
            challenge={challengeOf.get(sticker.challengeSlug)}
            mostScans={mostScans}
            look={sticker.code === picked?.code ? 'picked' : placing ? 'dimmed' : 'normal'}
            onPick={() => pick(sticker.code)}
            onMove={(place) => places.put(sticker.code, place)}
          />
        ))}
        {/* a click on the open map puts the sticker there while one is being placed; otherwise it lets go of the picked one */}
        <MapClicks onClick={(place) => (placing ? putPicked(place) : pick(null))} />
        <ZoomControl position="bottomright" />
      </MapContainer>

      <div className="map-side">
        <AddressSearch
          near={lookingAt}
          onSelect={(hit) => {
            flyTo(hit.place)
            if (placing) putPicked(hit.place)
          }}
        />
        {picked !== null && !placing && (
          <StickerCard
            sticker={picked}
            challenge={challengeOf.get(picked.challengeSlug)}
            onMove={() => setMoving(picked.code)}
            onTakeOff={() => {
              places.takeOff(picked.code)
              pick(null)
            }}
            onClose={() => pick(null)}
          />
        )}
        {stickers.length === 0 && (
          <p className="map-box map-empty">
            <strong>No stickers yet.</strong> Make one in a challenge’s “Stickers” tab, then put it on the map here.
          </p>
        )}
        {placed.length < stickers.length && (
          <UnplacedStickers stickers={stickers.filter((sticker) => !isPlaced(sticker))} challenges={challengeOf} picked={placing ? picked.code : null} onPick={pick} />
        )}
      </div>

      <div className="map-notes">
        {placing && (
          <p className="map-hint" role="status">
            <span>
              Click where <strong>{picked.label || shortAddress(picked)}</strong> {isPlaced(picked) ? 'should hang now' : 'hangs'}, or search an address.
            </span>
            <button type="button" onClick={() => (isPlaced(picked) ? setMoving(null) : pick(null))}>
              Cancel
            </button>
          </p>
        )}
        {(places.failure || lost) && (
          <p className="map-hint map-hint--failure" role="alert">
            {places.failure ? `The place was not saved. ${places.failure.detail || TRY_AGAIN}` : 'The browser did not say where you are. Search an address instead.'}
          </p>
        )}
      </div>
      <button type="button" className="map-locate" onClick={whereAmI} title="Where am I?" aria-label="Show where I am">
        <Icon name="locate" size={18} />
      </button>
    </section>
  )
}
