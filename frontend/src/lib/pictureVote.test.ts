import { describe, expect, it } from 'vitest'
import type { MemeEntry } from '../domain/quest'
import { afterVote, expectedWin, nextPair, topRated } from './pictureVote'

const entry = (id: string, rating: number, seen: number): MemeEntry => ({ id, caption: id, rating, seen })

describe('expectedWin', () => {
  it('is even for equal ratings', () => {
    expect(expectedWin(1000, 1000)).toBe(0.5)
  })

  it('favours the higher rating: ten to one at 400 points', () => {
    expect(expectedWin(1400, 1000)).toBeCloseTo(10 / 11, 12)
    expect(expectedWin(1000, 1400)).toBeCloseTo(1 / 11, 12)
  })
})

describe('afterVote', () => {
  const a = entry('a', 1000, 5), b = entry('b', 1000, 3), c = entry('c', 990, 7)

  it('moves 16 points between two equally rated pictures and counts both as seen', () => {
    expect(afterVote([a, b, c], a, b)).toEqual([entry('a', 1016, 6), entry('b', 984, 4), c])
  })

  it('moves more when the lower rated picture wins', () => {
    const strong = entry('strong', 1400, 1), weak = entry('weak', 1000, 1)
    const [, surprise] = afterVote([strong, weak], weak, strong)
    const [expectedWinner] = afterVote([strong, weak], strong, weak)
    expect(surprise.rating - 1000).toBeCloseTo(32 * (10 / 11), 10)
    expect(expectedWinner.rating - 1400).toBeCloseTo(32 * (1 / 11), 10)
  })

  it('leaves the other pictures and the list it was given alone', () => {
    const before = [a, b, c]
    const result = afterVote(before, a, b)
    expect(result[2]).toBe(c)
    expect(before).toEqual([entry('a', 1000, 5), entry('b', 1000, 3), entry('c', 990, 7)])
  })
})

describe('nextPair', () => {
  const entries = [entry('often', 1100, 9), entry('new', 1000, 0), entry('some', 1050, 2), entry('some-better', 1080, 2)]

  it('shows the least seen pictures first, the better rated one on a tie', () => {
    expect(nextPair(entries, [])?.map((e) => e.id)).toEqual(['new', 'some-better'])
  })

  it('never shows a picture twice to the same person', () => {
    expect(nextPair(entries, ['new', 'some-better'])?.map((e) => e.id)).toEqual(['some', 'often'])
  })

  it('has nothing to show once fewer than two pictures are left', () => {
    expect(nextPair(entries, ['new', 'some-better', 'some'])).toBeNull()
    expect(nextPair([], [])).toBeNull()
  })

  it('leaves the list it was given in its order', () => {
    nextPair(entries, [])
    expect(entries.map((e) => e.id)).toEqual(['often', 'new', 'some', 'some-better'])
  })
})

describe('topRated', () => {
  it('lists the best rated first and stops at the count', () => {
    const entries = [entry('c', 990, 0), entry('a', 1100, 0), entry('d', 900, 0), entry('b', 1000, 0)]
    expect(topRated(entries, 3).map((e) => e.id)).toEqual(['a', 'b', 'c'])
    expect(entries.map((e) => e.id)).toEqual(['c', 'a', 'd', 'b'])
  })

  it('returns what there is when there are fewer', () => {
    expect(topRated([entry('a', 1, 0)], 3)).toHaveLength(1)
  })
})
