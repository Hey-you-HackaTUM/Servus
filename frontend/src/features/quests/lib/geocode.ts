import type { LatLng } from '../../../shared/lib/geo'
import { PINNED_PLACE } from './places'

// Address search and reverse lookup with Photon (komoot), a free geocoder on OpenStreetMap data.
// Unlike Nominatim, Photon allows search-as-you-type. Results are limited to Munich.
// Only addresses typed by city staff are sent, never data about citizens.

const API = 'https://photon.komoot.io'
const MUNICH_BBOX = '11.36,48.06,11.72,48.25'

export type AddressHit = { label: string; address: string; position: LatLng }

type PhotonProps = {
  name?: string
  street?: string
  housenumber?: string
  postcode?: string
  city?: string
  district?: string
}
type PhotonFeature = { properties: PhotonProps; geometry: { coordinates: [number, number] } }

export function toHit(f: PhotonFeature): AddressHit {
  const p = f.properties
  const street = [p.street, p.housenumber].filter(Boolean).join(' ')
  const town = [p.postcode, p.city].filter(Boolean).join(' ')
  const name = p.name && p.name !== street ? p.name : ''
  const [lng, lat] = f.geometry.coordinates
  return {
    label: name || street || town || PINNED_PLACE,
    address: [name ? street : '', town].filter(Boolean).join(', ') || street,
    position: [lat, lng],
  }
}

export async function searchAddress(query: string, signal?: AbortSignal): Promise<AddressHit[]> {
  const url = `${API}/api/?q=${encodeURIComponent(query)}&lang=de&limit=5&bbox=${MUNICH_BBOX}&lat=48.137&lon=11.575`
  const res = await fetch(url, { signal })
  if (!res.ok) return []
  const data = (await res.json()) as { features: PhotonFeature[] }
  return data.features.map(toHit)
}

export async function reverseAddress(position: LatLng): Promise<AddressHit | null> {
  try {
    const res = await fetch(`${API}/reverse?lat=${position[0]}&lon=${position[1]}&lang=de`)
    if (!res.ok) return null
    const data = (await res.json()) as { features: PhotonFeature[] }
    return data.features[0] ? toHit(data.features[0]) : null
  } catch {
    return null
  }
}
