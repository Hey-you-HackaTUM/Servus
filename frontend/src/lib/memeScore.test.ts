import { describe, expect, it } from 'vitest'
import { duelRecord, memeScore, rankMemes } from './memeScore'

const meme = (id: string, wins: number, duels: number) => ({ id, wins, duels })

describe('memeScore', () => {
  it('is 0 without duels', () => {
    expect(memeScore(meme('a', 0, 0))).toBe(0)
  })

  it('is the lower bound of the 95 % interval of the win share, as a whole number', () => {
    expect(memeScore(meme('a', 2, 2))).toBe(34)
    expect(memeScore(meme('a', 30, 40))).toBe(60)
    expect(memeScore(meme('a', 1, 2))).toBe(9)
    expect(memeScore(meme('a', 3, 4))).toBe(30)
    expect(memeScore(meme('a', 5, 5))).toBe(57)
    expect(memeScore(meme('a', 100, 100))).toBe(96)
  })

  it('trusts the same win share more when there are more duels', () => {
    expect(memeScore(meme('a', 6, 8))).toBe(41)
    expect(memeScore(meme('a', 3, 4))).toBeLessThan(memeScore(meme('a', 6, 8)))
  })

  it('shows 0 for a meme that lost every duel', () => {
    expect(memeScore(meme('a', 0, 1))).toBe(0)
    // rounding leaves a negative zero here; it is shown as "0"
    expect(String(memeScore(meme('a', 0, 5)))).toBe('0')
    expect(`${memeScore(meme('a', 0, 40))}%`).toBe('0%')
  })
})

describe('rankMemes', () => {
  it('puts the best score first', () => {
    const ranked = rankMemes([meme('few', 2, 2), meme('none', 0, 0), meme('many', 30, 40)])
    expect(ranked.map((m) => m.id)).toEqual(['many', 'few', 'none'])
  })

  it('breaks a tie by the number of duels, then by id', () => {
    const ranked = rankMemes([meme('b', 0, 0), meme('lost-1', 0, 1), meme('a', 0, 0), meme('same', 3, 4), meme('equal', 3, 4)])
    expect(ranked.map((m) => m.id)).toEqual(['equal', 'same', 'lost-1', 'a', 'b'])
  })

  // Pins today's order: for 0 wins out of several duels the formula lands a hair below zero
  // (floating point), so such a meme ranks behind memes that have not duelled at all.
  it('ranks a meme that lost several duels behind memes without duels', () => {
    const ranked = rankMemes([meme('lost-5', 0, 5), meme('new', 0, 0), meme('lost-1', 0, 1)])
    expect(ranked.map((m) => m.id)).toEqual(['lost-1', 'new', 'lost-5'])
  })

  it('returns a new list with the same objects and leaves the input alone', () => {
    const first = { ...meme('first', 1, 2), src: '/a.jpg' }
    const second = { ...meme('second', 2, 2), src: '/b.jpg' }
    const input = [first, second]
    const ranked = rankMemes(input)
    expect(ranked).not.toBe(input)
    expect(input).toEqual([first, second])
    expect(ranked[0]).toBe(second)
    expect(ranked[1]).toBe(first)
  })

  it('handles an empty list', () => {
    expect(rankMemes([])).toEqual([])
  })
})

describe('duelRecord', () => {
  it('says how many duels were won', () => {
    expect(duelRecord(meme('a', 30, 40))).toBe('won 30 of 40')
    expect(duelRecord(meme('a', 0, 3))).toBe('won 0 of 3')
  })

  it('has its own wording before the first duel', () => {
    expect(duelRecord(meme('a', 0, 0))).toBe('no duels yet')
  })
})
