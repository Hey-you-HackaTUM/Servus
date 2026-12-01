import { distance } from '../../../shared/lib/geo'
import type { LatLng } from '../../../shared/lib/geo'
import type { StickerSpot } from './quest'
import type { OpenPoint } from './openData'

/** What a place is called while it is just a pin on the map. An address lookup may replace this name. */
export const PINNED_PLACE = 'Pinned place'

const NEAR_M = 400 // a pin this close to a known place is named after it

export type NamedPlace = { name: string; position: LatLng }

/** The places a new pin can be named after: Ratschbankerl, sticker spots and fountains with a name of their own. */
export function knownPlaces(ratschbankerl: OpenPoint[], spots: StickerSpot[], fountains: OpenPoint[]): NamedPlace[] {
  return [
    ...ratschbankerl.map((p): NamedPlace => ({ name: `Ratschbankerl ${p.name}`, position: [p.lat, p.lng] })),
    ...spots.map((s): NamedPlace => ({ name: s.name, position: s.position })),
    // generic fountain names ("Trinkwasserspender") don't help as a place name
    ...fountains.filter((p) => !/^trink(wasser|brunnen)/i.test(p.name)).map((p): NamedPlace => ({ name: p.name, position: [p.lat, p.lng] })),
  ]
}

/** "Near <the closest known place>" when one is within 400 m, otherwise the plain pinned place. */
export function placeNameNear(position: LatLng, known: NamedPlace[]): string {
  const nearest = [...known].sort((a, b) => distance(a.position, position) - distance(b.position, position))[0]
  return nearest && distance(nearest.position, position) < NEAR_M ? `Near ${nearest.name}` : PINNED_PLACE
}
