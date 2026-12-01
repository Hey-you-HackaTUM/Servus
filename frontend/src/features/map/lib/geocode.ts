import type { Place } from '../../../api/generated/model'

// Address search with Photon (komoot), a free geocoder on OpenStreetMap data that allows searching while
// someone types. It gets what was typed into the desk's search field and, when the map is zoomed in, roughly
// where the map is looking, so that places nearby come first. Nothing about visitors is ever sent.
// This file holds the only request the desk makes to it.

const SEARCH = 'https://photon.komoot.io/api/'
const MOST_HITS = 5

export type AddressHit = { label: string; address: string; place: Place }

type PhotonProperties = {
  name?: string
  street?: string
  housenumber?: string
  postcode?: string
  city?: string
  country?: string
}
type PhotonFeature = { properties: PhotonProperties; geometry: { coordinates: [number, number] } }

/** What Photon found, as a line to pick from: a label, and below it where that is. */
export function toHit(feature: PhotonFeature): AddressHit {
  const found = feature.properties
  const street = [found.street, found.housenumber].filter(Boolean).join(' ')
  const town = [found.postcode, found.city].filter(Boolean).join(' ')
  const name = found.name && found.name !== street ? found.name : ''
  const label = name || street || town || found.country || 'Unnamed place'
  const [longitude, latitude] = feature.geometry.coordinates
  return {
    label,
    // the rest of the address; what the label says already is not said again
    address: [street, town, found.country].filter((part) => part && part !== label).join(', '),
    place: { latitude, longitude },
  }
}

/** Addresses and places for what was typed. `near` puts places around it first; it is sent rounded to about a kilometre. */
export async function searchAddress(query: string, near: Place | null, signal?: AbortSignal): Promise<AddressHit[]> {
  const asked = new URLSearchParams({ q: query, limit: String(MOST_HITS) })
  if (near !== null) {
    asked.set('lat', near.latitude.toFixed(2))
    asked.set('lon', near.longitude.toFixed(2))
  }
  const answer = await fetch(`${SEARCH}?${asked}`, { signal })
  if (!answer.ok) return []
  const found = (await answer.json()) as { features: PhotonFeature[] }
  return found.features.map(toHit)
}
