import { describe, expect, it } from 'vitest'
import { completionShare, defaultConfig } from './quest'

describe('completionShare', () => {
  it('is the share of scans that ended in a completed quest', () => {
    expect(completionShare({ scans: 812, completions: 655 })).toBe(655 / 812)
    expect(completionShare({ scans: 4, completions: 1 })).toBe(0.25)
    expect(completionShare({ scans: 10, completions: 10 })).toBe(1)
  })

  it('is 0 while nobody has scanned', () => {
    expect(completionShare({ scans: 0, completions: 0 })).toBe(0)
    expect(completionShare({ scans: 0, completions: 3 })).toBe(0)
  })

  it('can exceed 1 when more is counted than scanned, as for the real challenges', () => {
    expect(completionShare({ scans: 2, completions: 5 })).toBe(2.5)
  })
})

describe('defaultConfig', () => {
  it('starts every block empty', () => {
    expect(defaultConfig('checkin')).toEqual({ question: '', options: [], starter: '', imageSet: '' })
    expect(defaultConfig('text')).toEqual({ question: '', options: [], starter: '', imageSet: '' })
  })

  it('gives a poll two empty answers and a ranking the landmark pictures', () => {
    expect(defaultConfig('poll').options).toEqual(['', ''])
    expect(defaultConfig('ranking').imageSet).toBe('landmarks')
  })
})
