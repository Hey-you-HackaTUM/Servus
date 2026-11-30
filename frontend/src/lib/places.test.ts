import { describe, expect, it } from 'vitest'
import type { StickerSpot } from '../domain/quest'
import { PINNED_PLACE, knownPlaces, placeNameNear } from './places'
import type { NamedPlace } from './places'

const spot = (name: string, lat: number, lng: number): StickerSpot => ({ id: name, name, position: [lat, lng], scans: 0, completions: 0, questId: null })

describe('knownPlaces', () => {
  it('lists Ratschbankerl first, then sticker spots, then fountains', () => {
    const places = knownPlaces([{ name: 'Nußbaumpark', lat: 48.13, lng: 11.56 }], [spot('Marienplatz', 48.137, 11.575)], [{ name: 'Fischbrunnen', lat: 48.1373, lng: 11.576 }])
    expect(places).toEqual([
      { name: 'Ratschbankerl Nußbaumpark', position: [48.13, 11.56] },
      { name: 'Marienplatz', position: [48.137, 11.575] },
      { name: 'Fischbrunnen', position: [48.1373, 11.576] },
    ])
  })

  it('leaves out fountains that only have a generic name', () => {
    const fountains = [
      { name: 'Trinkwasserspender', lat: 48.1, lng: 11.5 },
      { name: 'trinkbrunnen am Park', lat: 48.1, lng: 11.5 },
      { name: 'Brunnen mit Trinkwasser', lat: 48.1, lng: 11.5 },
    ]
    expect(knownPlaces([], [], fountains).map((p) => p.name)).toEqual(['Brunnen mit Trinkwasser'])
  })
})

describe('placeNameNear', () => {
  const known: NamedPlace[] = [
    { name: 'Marienplatz', position: [48.1374, 11.5755] },
    { name: 'Odeonsplatz', position: [48.1426, 11.5776] },
  ]

  it('names a pin after the closest known place', () => {
    expect(placeNameNear([48.1376, 11.5757], known)).toBe('Near Marienplatz')
    expect(placeNameNear([48.1424, 11.5775], known)).toBe('Near Odeonsplatz')
  })

  it('needs the place to be closer than 400 m', () => {
    expect(placeNameNear([48.1374 + 399 / 111_000, 11.5755], [known[0]])).toBe('Near Marienplatz')
    expect(placeNameNear([48.1374 + 401 / 111_000, 11.5755], [known[0]])).toBe(PINNED_PLACE)
  })

  it('is a plain pinned place when nothing is known', () => {
    expect(placeNameNear([48.1374, 11.5755], [])).toBe('Pinned place')
  })

  it('takes the first of two places that are equally close, and leaves the list alone', () => {
    const twins: NamedPlace[] = [
      { name: 'First', position: [48.1, 11.5] },
      { name: 'Second', position: [48.1, 11.5] },
    ]
    expect(placeNameNear([48.1, 11.5], twins)).toBe('Near First')
    const farFirst: NamedPlace[] = [known[1], known[0]]
    placeNameNear([48.1374, 11.5755], farFirst)
    expect(farFirst.map((p) => p.name)).toEqual(['Odeonsplatz', 'Marienplatz'])
  })
})
