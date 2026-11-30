import { describe, expect, it } from 'vitest'
import { pollTally } from './pollTally'

describe('pollTally', () => {
  it('shows the stored votes before the visitor has chosen', () => {
    expect(pollTally(4, [142, 96, 61, 23], null)).toEqual({ counts: [142, 96, 61, 23], total: 322 })
  })

  it('adds the visitor’s own vote', () => {
    expect(pollTally(4, [142, 96, 61, 23], 2)).toEqual({ counts: [142, 96, 62, 23], total: 323 })
  })

  it('counts answers without stored votes as 0', () => {
    expect(pollTally(3, [5], 1)).toEqual({ counts: [5, 1, 0], total: 6 })
    expect(pollTally(2, undefined, 0)).toEqual({ counts: [1, 0], total: 1 })
  })

  it('never has a total of 0, so shares can be computed', () => {
    expect(pollTally(2, undefined, null)).toEqual({ counts: [0, 0], total: 1 })
    expect(pollTally(0, undefined, null)).toEqual({ counts: [], total: 1 })
  })

  it('ignores stored votes for answers the poll does not have', () => {
    expect(pollTally(2, [1, 2, 3], null)).toEqual({ counts: [1, 2], total: 3 })
  })
})
