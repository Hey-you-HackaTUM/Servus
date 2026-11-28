import L from 'leaflet'
import type { Feature, MultiPolygon } from 'geojson'
import type { Layer, LeafletEvent, LeafletMouseEvent, Marker as LeafletMarker, Path } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet'
import { setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { useEffect, useMemo, useRef } from 'react'
import { Circle, CircleMarker, GeoJSON, MapContainer, Marker, Pane, Popup, Tooltip, ZoomControl, useMap, useMapEvents } from 'react-leaflet'
import { formatFull } from '../../lib/format'
import { Icon } from '../../lib/icons'
import type { DistrictProps, OpenData, OpenPoint } from '../../lib/useOpenData'
import type { Category, LatLng, Moment, Quest, StickerSpot } from '../../mocks/dashboardData'
import { MUNICH_CENTER, blindSpots } from '../../mocks/dashboardData'
import { MAP_ATTRIBUTION, MAP_STYLE } from './mapStyle'
import { blindSpotIcon, bubbleIcon, openDataIcon, questIcon, rippleIcon, spotIcon } from './mapMarkers'
import type { PinState } from './mapMarkers'

export type Ripple = { id: number; position: LatLng; category: Category | null }
export type PlaceDraft = { name: string; position: LatLng; source?: string }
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
  focusOffsetX: number
  picking: boolean
  onQuestHover: (id: string | null) => void
  onQuestSelect: (id: string) => void
  onPlace: (place: PlaceDraft) => void
  onPick: (position: LatLng) => void
  onDrag: (position: LatLng) => void
}

function FlyTo({ focus, offsetX }: { focus: MapFocus | null; offsetX: number }) {
  const map = useMap()
  const latest = useRef({ focus, offsetX })
  useEffect(() => {
    latest.current = { focus, offsetX }
  })
  const focusKey = focus?.key
  // Fly only when a new focus is requested, not on every render.
  useEffect(() => {
    const { focus: target, offsetX: dx } = latest.current
    if (focusKey === undefined || !target) return
    const zoom = Math.max(map.getZoom(), 14)
    map.flyTo(map.unproject(map.project(target.position, zoom).add([dx, 0]), zoom), zoom, { duration: 0.7 })
  }, [focusKey, map])
  return null
}

/** Turning the zones on shows the whole city. */
function FitCity({ active, data }: { active: boolean; data: OpenData['districts'] }) {
  const map = useMap()
  useEffect(() => {
    if (active && data) map.flyToBounds(L.geoJSON(data).getBounds(), { padding: [24, 24], duration: 0.7 })
  }, [active, data, map])
  return null
}

// MapLibre 6 ships its worker as a separate module; Vite bundles it and gives us the URL.
setWorkerUrl(maplibreWorkerUrl)

const DATA_ATTRIBUTION = 'Open data: Landeshauptstadt München (dl-de/by-2.0)'

/** Vector basemap rendered by MapLibre inside Leaflet, so all Leaflet markers keep working. */
function VectorBasemap() {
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

function PickHandler({ active, onPick }: { active: boolean; onPick: (p: LatLng) => void }) {
  useMapEvents({
    click(e) {
      if (active) onPick([e.latlng.lat, e.latlng.lng])
    },
  })
  return null
}

function OpenDataPopup({ point, kind, label, onPlace }: { point: OpenPoint; kind: string; label: string; onPlace: Props['onPlace'] }) {
  const map = useMap()
  return (
    <Popup closeButton={false} className="od-popup">
      <div className="od-popup-kind">{kind} · open data</div>
      <div className="od-popup-name">{point.name}</div>
      {point.district && <div className="od-popup-meta">{point.district}</div>}
      <button
        type="button"
        className="btn btn-primary btn-small"
        onClick={() => {
          map.closePopup()
          onPlace({ name: point.name, position: [point.lat, point.lng], source: `${kind} · open data` })
        }}
      >
        <Icon name={label === 'Use this place' ? 'check' : 'plus'} size={14} /> {label}
      </button>
    </Popup>
  )
}

/** Area-weighted centroid of each district's largest polygon (good enough at city scale). */
function districtCentroids(data: OpenData['districts']) {
  if (!data) return []
  return data.features.map((f) => {
    let best: { area: number; position: LatLng } = { area: 0, position: MUNICH_CENTER }
    for (const polygon of f.geometry.coordinates) {
      const ring = polygon[0]
      let a = 0
      let x = 0
      let y = 0
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [x0, y0] = ring[j]
        const [x1, y1] = ring[i]
        const cross = x0 * y1 - x1 * y0
        a += cross
        x += (x0 + x1) * cross
        y += (y0 + y1) * cross
      }
      if (Math.abs(a) > best.area) best = { area: Math.abs(a), position: [y / (3 * a), x / (3 * a)] }
    }
    return { id: f.properties.id, name: f.properties.name, position: best.position }
  })
}

export function QuestMap(props: Props) {
  const { mode, quests, spots, openData, editingId, ripples, bubbles } = props
  const desk = mode === 'desk'
  const placed = quests.filter((q) => q.place)
  const editing = quests.find((q) => q.id === editingId) ?? null
  const placeLabel = editingId ? 'Use this place' : 'Create quest here'
  const maxZone = Math.max(...Object.values(props.districtValues), 1)
  const centroids = useMemo(() => districtCentroids(openData.districts), [openData.districts])
  const showCircles = !desk // desk shows districts as areas, the display as circles

  // District outlines stay thin ink lines. Activity is a solid blue circle per district (area ∝ quests done):
  // flat, on-palette, and big districts don't look busier just because they are big.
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
  const circleRadius = (value: number) => (desk ? 5 : 8) + (desk ? 20 : 30) * Math.sqrt(value / maxZone)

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

      {showCircles &&
        centroids.map((c) => {
          const value = props.districtValues[c.id] ?? 0
          const radius = Math.max(4, circleRadius(value))
          return (
            <CircleMarker
              key={`zone-${c.id}-${mode}`}
              center={c.position}
              radius={radius}
              pathOptions={{ color: desk ? '#FFFFFF' : '#F2D874', weight: 2, fillColor: '#3355B3', fillOpacity: desk ? 0.85 : 1 }}
            >
              {desk ? (
                <Tooltip className="map-tip" direction="top" offset={[0, -radius]}>
                  <strong>{formatFull(value)}</strong> quests done today
                  <br />
                  <span>{c.name}</span>
                </Tooltip>
              ) : (
                value >= maxZone * 0.55 && (
                  <Tooltip permanent direction="center" className="zone-num">
                    {formatFull(value)}
                  </Tooltip>
                )
              )}
            </CircleMarker>
          )
        })}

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
        {!desk && ripples.map((r) => <Marker key={`r-${r.id}`} position={r.position} icon={rippleIcon(r.category)} interactive={false} />)}
      </Pane>
      <Pane name="bubbles" style={{ zIndex: 660, pointerEvents: 'none' }}>
        {!desk &&
          bubbles.map((m) => (
            <Marker key={`b-${m.id}`} position={m.position} icon={bubbleIcon(m.text, m.place, m.category)} interactive={false} />
          ))}
      </Pane>

      {desk && <ZoomControl position="bottomright" />}
      <FitCity active={props.zones || !desk} data={openData.districts} />
      <FlyTo focus={props.focus} offsetX={props.focusOffsetX} />
      <PickHandler active={props.picking} onPick={props.onPick} />
    </MapContainer>
  )
}
