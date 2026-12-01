// Places on the map. Positions are [latitude, longitude], as Leaflet expects them.

export type LatLng = [number, number]

export const MUNICH_CENTER: LatLng = [48.1372, 11.5755]

// One degree in metres at Munich's latitude: good enough to compare distances inside the city.
const METRES_PER_DEGREE_NORTH = 111_000
const METRES_PER_DEGREE_EAST = 74_000

/** Rough distance in metres between two places in Munich. */
export function distance(a: LatLng, b: LatLng) {
  return Math.hypot((a[0] - b[0]) * METRES_PER_DEGREE_NORTH, (a[1] - b[1]) * METRES_PER_DEGREE_EAST)
}
