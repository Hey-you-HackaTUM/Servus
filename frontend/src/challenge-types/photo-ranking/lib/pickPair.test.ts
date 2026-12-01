import { describe, expect, it } from 'vitest'
import { pickPair } from './pickPair'

const photo = (id: number, duels: number) => ({ id, duels, wins: 0, score: 0, src: `/api/media/${id}.jpg` })
const noShuffle = () => 0

describe('pickPair', () => {
  it('takes the two photos with the fewest duels, so new ones get their votes', () => {
    const photos = [photo(1, 40), photo(2, 0), photo(3, 12), photo(4, 1)]
    expect(pickPair(photos, [], noShuffle)).toEqual([2, 4])
  })

  it('leaves out what this device has already seen', () => {
    const photos = [photo(1, 40), photo(2, 0), photo(3, 12), photo(4, 1)]
    expect(pickPair(photos, [2, 4], noShuffle)).toEqual([3, 1])
  })

  it('has no pair once fewer than two unseen photos are left', () => {
    const photos = [photo(1, 1), photo(2, 2), photo(3, 3)]
    expect(pickPair(photos, [1, 2], noShuffle)).toBeNull()
    expect(pickPair([], [], noShuffle)).toBeNull()
  })

  it('mixes photos with a similar number of duels, but never puts a much-seen one first', () => {
    const photos = [photo(1, 0), photo(2, 1), photo(3, 2), photo(4, 30)]
    // the highest possible shuffle for the first photo only: it moves behind its close neighbours
    const numbers = [0.99, 0, 0, 0]
    const pair = pickPair(photos, [], () => numbers.shift() ?? 0)
    expect(pair).toEqual([2, 3])
    for (let run = 0; run < 50; run++) expect(pickPair(photos, [])).not.toContain(4)
  })
})
