import { afterEach, describe, expect, it, vi } from 'vitest'
import { searchAddress, toHit } from './geocode'

type Properties = Parameters<typeof toHit>[0]['properties']
const feature = (properties: Properties, coordinates: [number, number] = [4.3525, 50.8467]) => ({ properties, geometry: { coordinates } })

describe('toHit', () => {
  it('uses the name as label and puts street, town and country into the address', () => {
    const hit = toHit(feature({ name: 'Town Hall', street: 'Grand-Place', housenumber: '1', postcode: '1000', city: 'Brussels', country: 'Belgium' }))
    expect(hit).toEqual({ label: 'Town Hall', address: 'Grand-Place 1, 1000 Brussels, Belgium', place: { latitude: 50.8467, longitude: 4.3525 } })
  })

  it('turns Photon’s longitude and latitude the right way round', () => {
    expect(toHit(feature({}, [4.5, 50.1])).place).toEqual({ latitude: 50.1, longitude: 4.5 })
  })

  it('falls back to the street as label when there is no name, and does not repeat it in the address', () => {
    const hit = toHit(feature({ street: 'Grand-Place', housenumber: '1', postcode: '1000', city: 'Brussels' }))
    expect(hit.label).toBe('Grand-Place 1')
    expect(hit.address).toBe('1000 Brussels')
  })

  it('ignores a name that only repeats the street', () => {
    const hit = toHit(feature({ name: 'Grand-Place', street: 'Grand-Place', city: 'Brussels' }))
    expect(hit.label).toBe('Grand-Place')
    expect(hit.address).toBe('Brussels')
  })

  it('names a town or a country by itself', () => {
    expect(toHit(feature({ name: 'Brussels', country: 'Belgium' }))).toMatchObject({ label: 'Brussels', address: 'Belgium' })
    expect(toHit(feature({ name: 'Belgium', country: 'Belgium' }))).toMatchObject({ label: 'Belgium', address: '' })
  })

  it('falls back to the town, then to the country, then to "Unnamed place"', () => {
    expect(toHit(feature({ postcode: '1000', city: 'Brussels' }))).toMatchObject({ label: '1000 Brussels', address: '' })
    expect(toHit(feature({ country: 'Belgium' }))).toMatchObject({ label: 'Belgium', address: '' })
    expect(toHit(feature({}))).toMatchObject({ label: 'Unnamed place', address: '' })
  })
})

describe('the request to Photon', () => {
  const answer = (body: unknown, ok = true) => vi.fn(async () => ({ ok, json: async () => body }))
  afterEach(() => vi.unstubAllGlobals())

  it('sends what was typed and asks for five results at most, anywhere in the world', async () => {
    const fetch = answer({ features: [feature({ name: 'Town Hall' })] })
    vi.stubGlobal('fetch', fetch)
    const signal = new AbortController().signal

    const hits = await searchAddress('Grand-Place 1 & more', null, signal)

    expect(fetch).toHaveBeenCalledWith('https://photon.komoot.io/api/?q=Grand-Place+1+%26+more&limit=5', { signal })
    expect(hits).toEqual([{ label: 'Town Hall', address: '', place: { latitude: 50.8467, longitude: 4.3525 } }])
  })

  it('says roughly where the map is looking, so that places nearby come first', async () => {
    const fetch = answer({ features: [] })
    vi.stubGlobal('fetch', fetch)

    await searchAddress('station', { latitude: 50.846712, longitude: 4.352498 })

    expect(fetch).toHaveBeenCalledWith('https://photon.komoot.io/api/?q=station&limit=5&lat=50.85&lon=4.35', { signal: undefined })
  })

  it('finds nothing when the search fails on the server', async () => {
    vi.stubGlobal('fetch', answer({}, false))
    expect(await searchAddress('Grand-Place', null)).toEqual([])
  })
})
