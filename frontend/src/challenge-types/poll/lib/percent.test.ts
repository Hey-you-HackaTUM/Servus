import { describe, expect, it } from 'vitest'
import { percent } from './percent'

describe('percent', () => {
  it('is the share of all votes, rounded', () => {
    expect(percent(1, 3)).toBe(33)
    expect(percent(2, 3)).toBe(67)
    expect(percent(5, 5)).toBe(100)
  })

  it('is 0 while nobody has voted', () => {
    expect(percent(0, 0)).toBe(0)
  })
})
