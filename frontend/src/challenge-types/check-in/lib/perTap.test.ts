import { describe, expect, it } from 'vitest'
import { perTap } from './perTap'

describe('perTap', () => {
  it('says what a tap adds when it is more than one', () => {
    expect(perTap({ type: 'check-in', amount: 24, unit: 'steps' })).toBe('+24 steps')
    expect(perTap({ type: 'check-in', amount: 1500, unit: 'metres' })).toBe('+1,500 metres')
  })

  it('leaves out a unit that was not given', () => {
    expect(perTap({ type: 'check-in', amount: 5, unit: '' })).toBe('+5')
    expect(perTap({ type: 'check-in', amount: 5 })).toBe('+5')
  })

  it('says nothing when a tap counts one, with or without a unit', () => {
    expect(perTap({ type: 'check-in', amount: 1, unit: 'coffees' })).toBeNull()
    expect(perTap({ type: 'check-in' })).toBeNull()
  })
})
