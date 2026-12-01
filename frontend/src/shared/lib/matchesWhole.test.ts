import { describe, expect, it } from 'vitest'
import { matchesWhole } from './matchesWhole'

describe('matchesWhole', () => {
  const code = /[A-Za-z0-9-]{3,16}/

  it('accepts a text that fits from its first to its last character', () => {
    expect(matchesWhole(code, 'coffee')).toBe(true)
    expect(matchesWhole(code, 'K7-QP2')).toBe(true)
  })

  it('refuses a text of which only a piece fits', () => {
    expect(code.test('not a code!')).toBe(true) // the plain expression finds "not"
    expect(matchesWhole(code, 'not a code!')).toBe(false)
    expect(matchesWhole(code, 'ab')).toBe(false)
    expect(matchesWhole(code, 'a'.repeat(17))).toBe(false)
  })

  it('treats alternatives as one pattern', () => {
    expect(matchesWhole(/cat|dog/, 'dog')).toBe(true)
    expect(matchesWhole(/cat|dog/, 'hotdog')).toBe(false)
  })
})
