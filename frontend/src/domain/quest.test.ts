import { describe, expect, it } from 'vitest'
import { MECHANICS, completionShare, defaultConfig } from './quest'
import type { Mechanic } from './quest'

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

describe('what the editor says about each building block', () => {
  const mechanics = Object.keys(MECHANICS) as Mechanic[]

  it('offers the blocks in a fixed order', () => {
    expect(mechanics).toEqual(['checkin', 'text', 'relay', 'poll', 'meme', 'ranking'])
  })

  it('asks for a question where the block has one, with its own wording and example', () => {
    expect(mechanics.map((m) => [m, MECHANICS[m].question])).toEqual([
      ['checkin', undefined],
      ['text', { label: 'Question', placeholder: 'e.g. Your favourite spot in Giesing?' }],
      ['relay', undefined],
      ['poll', { label: 'Question', placeholder: 'e.g. Best Biergarten in Munich?' }],
      ['meme', { label: 'Theme of this round', placeholder: 'e.g. What makes Munich Munich?' }],
      ['ranking', { label: 'Question', placeholder: 'e.g. Which spot is more beautiful?' }],
    ])
  })

  it('explains whether answers are checked', () => {
    expect(mechanics.map((m) => [m, MECHANICS[m].moderated, MECHANICS[m].moderationNote])).toEqual([
      ['checkin', false, 'No free text, so there is nothing to moderate.'],
      ['text', true, 'Answers are checked before anyone sees them. See Moderation.'],
      ['relay', true, 'Answers are checked before anyone sees them. See Moderation.'],
      ['poll', false, 'No free text, so there is nothing to moderate.'],
      ['meme', true, 'Visitor uploads are checked before anyone can vote on them. See Moderation.'],
      ['ranking', false, 'Only pictures you provide, so there is nothing to moderate.'],
    ])
  })
})
