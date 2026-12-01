import { describe, expect, it } from 'vitest'
import { freshIds, withArrivals } from './arrivals'

describe('withArrivals', () => {
  it('treats what is there when the screen opens as old', () => {
    const seen = withArrivals(null, [1, 2], 5000)
    expect([...seen]).toEqual([
      [1, 0],
      [2, 0],
    ])
  })

  it('notes when a new answer was first seen', () => {
    const seen = withArrivals(withArrivals(null, [1], 5000), [2, 1], 9000)
    expect(seen.get(1)).toBe(0)
    expect(seen.get(2)).toBe(9000)
  })

  it('keeps the same record while nothing new arrives', () => {
    const seen = withArrivals(null, [1, 2], 5000)
    expect(withArrivals(seen, [2, 1], 9000)).toBe(seen)
  })

  it('starts a record even when the screen opens on an empty challenge, so the first answer counts as new', () => {
    const seen = withArrivals(withArrivals(null, [], 5000), [7], 6000)
    expect(seen.get(7)).toBe(6000)
  })
})

describe('freshIds', () => {
  const OPENED = 1_800_000_000_000 // a moment in time, in ms
  const seen = new Map([
    [1, 0], // was there when the screen opened
    [2, OPENED + 60_000],
  ])

  it('are the answers that arrived a moment ago', () => {
    expect(freshIds(seen, OPENED + 65_000, 12_000)).toEqual(new Set([2]))
  })

  it('are none once the moment has passed, or before anything was seen', () => {
    expect(freshIds(seen, OPENED + 80_000, 12_000)).toEqual(new Set())
    expect(freshIds(null, OPENED, 12_000)).toEqual(new Set())
  })
})
