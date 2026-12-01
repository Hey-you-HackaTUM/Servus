import type { Feature, MultiPolygon } from 'geojson'
import type { Layer, LeafletEvent, LeafletMouseEvent, Marker as LeafletMarker, Path } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'maplibre-gl/dist/maplibre-gl.css'
import { Circle, GeoJSON, MapContainer, Marker, Pane, Tooltip, ZoomControl } from 'react-leaflet'
import { MUNICH_CENTER } from '../../../shared/lib/geo'
import type { LatLng } from '../../../shared/lib/geo'
import type { Moment, Quest, StickerSpot } from '../lib/quest'
import { formatFull } from '../../../shared/lib/format'
import type { DistrictProps, OpenData } from '../lib/openData'
import { blindSpots } from '../mocks/dashboardData'
import { FitCity } from './map/FitCity'
import { FlyTo } from './map/FlyTo'
import { OpenDataPopup } from './map/OpenDataPopup'
import { PickHandler } from './map/PickHandler'
import { VectorBasemap } from './map/VectorBasemap'
import { blindSpotIcon, bubbleIcon, openDataIcon, questIcon, rippleIcon, spotIcon } from '../lib/mapMarkers'
import type { PinState } from '../lib/mapMarkers'

export type Ripple = { id: number; position: LatLng }
export type PlaceDraft = { name: string; position: LatLng; source?: string; address?: string }
export type MapFocus = { position: LatLng; key: number }

const benchIcon = openDataIcon('bench', 'bench')
const dropIcon = openDataIcon('drop', 'drop')

type Props = {
  mode: 'desk' | 'display'
  quests: Quest[]
  spots: StickerSpot[]
  openData: OpenData
  showOpenData: { ratschbankerl: boolean; fountains: boolean }
  zones: boolean
  districtValues: Record<string, number>
  editingId: string | null
  hoveredId: string | null
  ripples: Ripple[]
  bubbles: Moment[]
  focus: MapFocus | null
  picking: boolean
  onQuestHover: (id: string | null) => void
  onQuestSelect: (id: string) => void
  onPlace: (place: PlaceDraft) => void
  onPick: (position: LatLng) => void
  onDrag: (position: LatLng) => void
}

export function QuestMap(props: Props) {
  const { mode, quests, spots, openData, editingId, ripples, bubbles } = props
  const desk = mode === 'desk'
  const placed = quests.filter((q) => q.place)
  const editing = quests.find((q) => q.id === editingId) ?? null
  const placeLabel = editingId ? 'Use this place' : 'Create quest here'
  const maxZone = Math.max(...Object.values(props.districtValues), 1)

  // Display: district outlines stay thin ink lines.
  // Desk: districts as blue areas on the white map (blue over white stays clean), shade = quests done.
  // Without the districts lens they are just fine blue boundary lines.
  const zoneOpacity = (value: number) => 0.06 + 0.42 * (value / maxZone)
  const zoneStyle = (feature?: Feature<MultiPolygon, DistrictProps>) => {
    if (!desk) return { fillOpacity: 0, color: '#15171E', weight: 1.2, opacity: 0.4 }
    if (!props.zones) return { fillOpacity: 0, color: '#3355B3', weight: 1.2, opacity: 0.4 }
    const value = feature ? (props.districtValues[feature.properties.id] ?? 0) : 0
    return { fillColor: '#3355B3', fillOpacity: zoneOpacity(value), color: '#FFFFFF', weight: 2, opacity: 1 }
  }
  const onEachZone = (feature: Feature<MultiPolygon, DistrictProps>, layer: Layer) => {
    if (!desk || !props.zones) return
    const value = props.districtValues[feature.properties.id] ?? 0
    layer.bindTooltip(`<strong>${formatFull(value)}</strong> quests done today<br><span>${feature.properties.name}</span>`, {
      sticky: true,
      className: 'map-tip',
      direction: 'top',
      offset: [0, -8],
    })
    layer.on({
      mouseover: (e: LeafletMouseEvent) => (e.target as Path).setStyle({ fillOpacity: zoneOpacity(value) + 0.12, color: '#15171E', weight: 2.5 }),
      mouseout: (e: LeafletMouseEvent) => (e.target as Path).setStyle({ fillOpacity: zoneOpacity(value), color: '#FFFFFF', weight: 2 }),
    })
  }

  const pinState = (q: Quest): PinState => {
    if (q.id === editingId) return 'editing'
    if (q.id === props.hoveredId) return 'emph'
    if (editingId) return 'dim'
    return 'normal'
  }

  return (
    <MapContainer
      center={MUNICH_CENTER}
      zoom={13}
      minZoom={11}
      zoomSnap={0.25}
      zoomDelta={0.5}
      zoomControl={false}
      className={`quest-map ${props.picking ? 'is-picking' : ''}`}
    >
      {/* OpenStreetMap vector tiles, styled in our palette (mapStyle.ts) */}
      <VectorBasemap />

      {openData.districts && (
        <GeoJSON
          key={`${mode}-${props.zones}`}
          data={openData.districts}
          interactive={desk && props.zones}
          style={zoneStyle as never}
          onEachFeature={onEachZone as never}
        />
      )}

      {/* Desk: the quest being edited shows its radius and its stickers */}
      {desk && editing?.place && editing.radius > 0 && (
        <Circle
          center={editing.place.position}
          radius={editing.radius}
          interactive={false}
          pathOptions={{ color: '#3355B3', weight: 3, opacity: 1, fillColor: '#3355B3', fillOpacity: 0.12 }}
        />
      )}
      {desk &&
        editing &&
        spots
          .filter((s) => s.questId === editing.id)
          .map((s) => (
            <Marker key={`spot-${s.id}`} position={s.position} icon={spotIcon}>
              <Tooltip className="map-tip" direction="top" offset={[0, -6]}>
                <strong>Sticker {s.id}</strong>
                <br />
                <span>
                  {s.name} · {formatFull(s.scans)} scans
                </span>
              </Tooltip>
            </Marker>
          ))}

      {desk &&
        !editingId &&
        !props.zones &&
        blindSpots.map((b) => {
          const spot = spots.find((s) => s.id === b.spotId)
          if (!spot) return null
          return (
            <Marker
              key={`blind-${spot.id}`}
              position={spot.position}
              icon={blindSpotIcon}
              eventHandlers={{ click: () => props.onPlace({ name: spot.name, position: spot.position }) }}
            >
              <Tooltip className="map-tip" direction="top" offset={[0, -14]}>
                <strong>{formatFull(spot.scans)} scans, no quest here</strong>
                <br />
                <span>{b.hint}</span>
              </Tooltip>
            </Marker>
          )
        })}

      {desk &&
        !props.zones &&
        props.showOpenData.ratschbankerl &&
        openData.ratschbankerl.map((p) => (
          <Marker key={`rb-${p.name}`} position={[p.lat, p.lng]} icon={benchIcon}>
            <OpenDataPopup point={p} kind="Ratschbankerl" label={placeLabel} onPlace={props.onPlace} />
          </Marker>
        ))}
      {desk &&
        !props.zones &&
        props.showOpenData.fountains &&
        openData.fountains.map((p, i) => (
          <Marker key={`fo-${i}`} position={[p.lat, p.lng]} icon={dropIcon}>
            <OpenDataPopup point={p} kind="Drinking fountain" label={placeLabel} onPlace={props.onPlace} />
          </Marker>
        ))}

      {placed.map((q) => {
        const state = pinState(q)
        const isEditing = state === 'editing'
        return (
          <Marker
            key={`q-${q.id}-${state}-${q.status}-${q.category}-${q.title}-${Math.round((q.completions / Math.max(q.scans, 1)) * 100)}`}
            position={q.place!.position}
            icon={questIcon(q, state)}
            zIndexOffset={isEditing ? 2000 : state === 'emph' ? 1000 : 0}
            draggable={desk && isEditing}
            interactive={desk}
            eventHandlers={{
              mouseover: () => props.onQuestHover(q.id),
              mouseout: () => props.onQuestHover(null),
              click: () => props.onQuestSelect(q.id),
              dragend: (e: LeafletEvent) => {
                const ll = (e.target as LeafletMarker).getLatLng()
                props.onDrag([ll.lat, ll.lng])
              },
            }}
            title={q.title}
          />
        )
      })}

      <Pane name="ripples" style={{ zIndex: 640, pointerEvents: 'none' }}>
        {!desk && ripples.map((r) => <Marker key={`r-${r.id}`} position={r.position} icon={rippleIcon()} interactive={false} />)}
      </Pane>
      <Pane name="bubbles" style={{ zIndex: 660, pointerEvents: 'none' }}>
        {!desk &&
          bubbles.map((m) => (
            <Marker key={`b-${m.id}`} position={m.position} icon={bubbleIcon(m.text, m.place, m.category)} interactive={false} />
          ))}
      </Pane>

      {desk && <ZoomControl position="bottomright" />}
      <FitCity active={props.zones || !desk} data={openData.districts} />
      <FlyTo focus={props.focus} />
      <PickHandler active={props.picking} onPick={props.onPick} />
    </MapContainer>
  )
}
