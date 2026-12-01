import { describe, expect, it } from 'vitest'
import { MUNICH_CENTER, distance } from './geo'

describe('distance', () => {
  it('is 0 for the same place', () => {
    expect(distance(MUNICH_CENTER, MUNICH_CENTER)).toBe(0)
  })

  it('counts 111 km per degree north and 74 km per degree east', () => {
    expect(distance([48, 11], [49, 11])).toBe(111_000)
    expect(distance([48, 11], [48, 12])).toBe(74_000)
    expect(distance([48, 11], [48.003, 11.004])).toBeCloseTo(Math.hypot(333, 296), 6)
  })

  it('is the same in both directions', () => {
    expect(distance([48.1339, 11.567], [48.1435, 11.5878])).toBe(distance([48.1435, 11.5878], [48.1339, 11.567]))
  })
})
