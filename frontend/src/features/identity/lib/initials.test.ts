import { describe, expect, it } from 'vitest'
import { initials } from './initials'

describe('initials', () => {
  it('takes the first letter of the first and of the last name', () => {
    expect(initials('Grace Hopper')).toBe('GH')
    expect(initials('  ada  maria   lovelace ')).toBe('AL')
  })

  it('makes do with one letter for a single name', () => {
    expect(initials('Admin')).toBe('A')
  })

  it('keeps letters that are more than one unit of text whole', () => {
    expect(initials('Élodie Öztürk')).toBe('ÉÖ')
    expect(initials('😀 Smiley')).toBe('😀S')
  })

  it('has nothing to show for an empty name', () => {
    expect(initials('   ')).toBe('')
  })
})
