import { describe, expect, it } from 'vitest'
import { wallSlots } from './wallSlots'

const answer = (id: number) => ({ id, text: `compliment ${id}`, createdAt: '2026-11-28T10:00:00Z', approvedAt: '2026-11-28T10:01:00Z' })

describe('wallSlots', () => {
  it('gives every compliment the bubble its id points to', () => {
    const placed = wallSlots([answer(5), answer(2)], 4)
    expect(placed.map((a) => a?.id)).toEqual([undefined, 5, 2, undefined])
  })

  it('lets a newer compliment take over the bubble of an older one', () => {
    // 9 and 5 both belong into bubble 1 of 4; the list is newest first
    const placed = wallSlots([answer(9), answer(5)], 4)
    expect(placed[1]?.id).toBe(9)
  })

  it('keeps every other compliment where it was when a new one arrives', () => {
    const before = wallSlots([answer(3), answer(2), answer(1)], 14)
    const after = wallSlots([answer(18), answer(3), answer(2), answer(1)], 14)
    expect(after[4]?.id).toBe(18)
    expect(after.filter((_, bubble) => bubble !== 4)).toEqual(before.filter((_, bubble) => bubble !== 4))
  })

  it('leaves all bubbles empty while there are no compliments', () => {
    expect(wallSlots([], 3)).toEqual([undefined, undefined, undefined])
  })
})
