import { describe, expect, it } from 'vitest'
import { DESIGN_FILES, designsOf, viewFile } from './designFiles'

const at = (type: string, design: string, view: string) => `../../../challenge-types/${type}/designs/${design}/${view}.tsx`

const FILES = [
  at('check-in', 'default', 'Page'),
  at('check-in', 'default', 'Screen'),
  at('check-in', 'default', 'Results'),
  at('check-in', 'coffee', 'Page'),
  at('check-in', 'coffee', 'Screen'),
  at('check-in', 'zebra', 'Screen'), // a design that only changes the big screen
  at('poll', 'default', 'Page'),
  at('poll', 'coffee', 'Page'), // the same design name under another type is another design
]

describe('viewFile', () => {
  it('takes the view from the design of the challenge', () => {
    expect(viewFile(FILES, 'check-in', 'coffee', 'Screen')).toBe(at('check-in', 'coffee', 'Screen'))
  })

  it('falls back to the default design when the design is unknown', () => {
    expect(viewFile(FILES, 'check-in', 'no-such-design', 'Page')).toBe(at('check-in', 'default', 'Page'))
  })

  it('falls back to the default design for a view the design does not bring', () => {
    expect(viewFile(FILES, 'check-in', 'zebra', 'Screen')).toBe(at('check-in', 'zebra', 'Screen'))
    expect(viewFile(FILES, 'check-in', 'zebra', 'Page')).toBe(at('check-in', 'default', 'Page'))
    expect(viewFile(FILES, 'check-in', 'coffee', 'Results')).toBe(at('check-in', 'default', 'Results'))
  })

  it('keeps the designs of different types apart', () => {
    expect(viewFile(FILES, 'poll', 'coffee', 'Page')).toBe(at('poll', 'coffee', 'Page'))
    expect(viewFile(FILES, 'poll', 'zebra', 'Page')).toBe(at('poll', 'default', 'Page'))
  })

  it('finds nothing for a type without that view', () => {
    expect(viewFile(FILES, 'riddle', 'default', 'Page')).toBeUndefined()
    expect(viewFile(FILES, 'poll', 'default', 'Screen')).toBeUndefined()
  })
})

describe('designsOf', () => {
  it('lists the designs of a type once each, the default one first', () => {
    expect(designsOf(FILES, 'check-in')).toEqual(['default', 'coffee', 'zebra'])
    expect(designsOf(FILES, 'poll')).toEqual(['default', 'coffee'])
    expect(designsOf(FILES, 'riddle')).toEqual([])
  })
})

describe('the designs in the source tree', () => {
  const files = Object.keys(DESIGN_FILES)
  const types = [...new Set(files.map((file) => file.split('/challenge-types/')[1].split('/')[0]))]

  it('are found', () => {
    expect(types.length).toBeGreaterThan(0)
  })

  it('give every type a default design with all three views, so every challenge can be shown', () => {
    for (const type of types) {
      for (const view of ['Page', 'Screen', 'Results'] as const) {
        expect(viewFile(files, type, 'default', view), `${type}: ${view}`).toBe(at(type, 'default', view))
      }
    }
  })
})
