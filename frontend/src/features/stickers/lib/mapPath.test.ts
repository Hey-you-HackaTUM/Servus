import { describe, expect, it } from 'vitest'
import { mapPath, pickedCode } from './mapPath'

describe('the map’s address', () => {
  it('names the picked sticker, and reads it back', () => {
    expect(mapPath('K7QP2')).toBe('/?sticker=K7QP2')
    expect(pickedCode(new URLSearchParams(mapPath('coffee-1').slice(1)))).toBe('coffee-1')
  })

  it('picks nothing when no sticker is named', () => {
    expect(pickedCode(new URLSearchParams(''))).toBeNull()
  })
})
