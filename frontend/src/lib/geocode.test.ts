import { afterEach, describe, expect, it, vi } from 'vitest'
import { reverseAddress, searchAddress, toHit } from './geocode'

type Props = Parameters<typeof toHit>[0]['properties']
const feature = (properties: Props, coordinates: [number, number] = [11.5755, 48.1372]) => ({ properties, geometry: { coordinates } })

describe('toHit', () => {
  it('uses the name as label and puts street and town into the address', () => {
    const hit = toHit(feature({ name: 'Rathaus', street: 'Marienplatz', housenumber: '8', postcode: '80331', city: 'München' }))
    expect(hit).toEqual({ label: 'Rathaus', address: 'Marienplatz 8, 80331 München', position: [48.1372, 11.5755] })
  })

  it('turns Photon’s lng/lat into our lat/lng', () => {
    expect(toHit(feature({}, [11.5, 48.1])).position).toEqual([48.1, 11.5])
  })

  it('falls back to the street as label when there is no name', () => {
    const hit = toHit(feature({ street: 'Marienplatz', housenumber: '8', postcode: '80331', city: 'München' }))
    expect(hit.label).toBe('Marienplatz 8')
    expect(hit.address).toBe('80331 München')
  })

  it('ignores a name that only repeats the street', () => {
    const hit = toHit(feature({ name: 'Marienplatz', street: 'Marienplatz', city: 'München' }))
    expect(hit.label).toBe('Marienplatz')
    expect(hit.address).toBe('München')
  })

  it('keeps the street as address when there is no town', () => {
    expect(toHit(feature({ street: 'Marienplatz', housenumber: '8' }))).toMatchObject({ label: 'Marienplatz 8', address: 'Marienplatz 8' })
    expect(toHit(feature({ name: 'Rathaus', street: 'Marienplatz' }))).toMatchObject({ label: 'Rathaus', address: 'Marienplatz' })
  })

  it('falls back to the town, then to "Pinned place"', () => {
    expect(toHit(feature({ postcode: '80331', city: 'München' }))).toMatchObject({ label: '80331 München', address: '80331 München' })
    expect(toHit(feature({}))).toMatchObject({ label: 'Pinned place', address: '' })
    expect(toHit(feature({ district: 'Altstadt' }))).toMatchObject({ label: 'Pinned place', address: '' })
  })
})

describe('requests to Photon', () => {
  const answer = (body: unknown, ok = true) => vi.fn(async () => ({ ok, json: async () => body }))
  afterEach(() => vi.unstubAllGlobals())

  it('searches inside Munich, in German, with five results at most', async () => {
    const fetch = answer({ features: [feature({ name: 'Rathaus' })] })
    vi.stubGlobal('fetch', fetch)
    const signal = new AbortController().signal

    const hits = await searchAddress('Marienplatz 8', signal)

    expect(fetch).toHaveBeenCalledWith(
      'https://photon.komoot.io/api/?q=Marienplatz%208&lang=de&limit=5&bbox=11.36,48.06,11.72,48.25&lat=48.137&lon=11.575',
      { signal },
    )
    expect(hits).toEqual([{ label: 'Rathaus', address: '', position: [48.1372, 11.5755] }])
  })

  it('finds nothing when the search fails on the server', async () => {
    vi.stubGlobal('fetch', answer({}, false))
    expect(await searchAddress('Marienplatz')).toEqual([])
  })

  it('looks up the address of a position', async () => {
    const fetch = answer({ features: [feature({ street: 'Marienplatz' }), feature({ street: 'Other' })] })
    vi.stubGlobal('fetch', fetch)

    const hit = await reverseAddress([48.1, 11.5])

    expect(fetch).toHaveBeenCalledWith('https://photon.komoot.io/reverse?lat=48.1&lon=11.5&lang=de')
    expect(hit?.label).toBe('Marienplatz')
  })

  it('gives no address when nothing is there, the server says no, or the network is down', async () => {
    vi.stubGlobal('fetch', answer({ features: [] }))
    expect(await reverseAddress([48.1, 11.5])).toBeNull()
    vi.stubGlobal('fetch', answer({}, false))
    expect(await reverseAddress([48.1, 11.5])).toBeNull()
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new Error('offline'))))
    expect(await reverseAddress([48.1, 11.5])).toBeNull()
  })
})
