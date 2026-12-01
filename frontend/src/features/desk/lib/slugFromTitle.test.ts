import { describe, expect, it } from 'vitest'
import { createChallengeBodySlugMax, createChallengeBodySlugRegExp } from '../../../api/generated/admin/admin.zod'
import { matchesWhole } from '../../../shared/lib/matchesWhole'
import { slugFromTitle } from './slugFromTitle'

describe('slugFromTitle', () => {
  it('turns a title into lower-case words joined by hyphens', () => {
    expect(slugFromTitle('Coffee counter')).toBe('coffee-counter')
    expect(slugFromTitle('  What do you love?!  ')).toBe('what-do-you-love')
    expect(slugFromTitle('Top 10 – the best of 2026')).toBe('top-10-the-best-of-2026')
  })

  it('drops accents and umlaut dots instead of the whole letter', () => {
    expect(slugFromTitle('Bestes Café für Übermüdete')).toBe('bestes-cafe-fur-ubermudete')
  })

  it('stays within the length the backend allows and never ends in a hyphen', () => {
    const slug = slugFromTitle('word '.repeat(30))
    expect(slug.length).toBeLessThanOrEqual(createChallengeBodySlugMax)
    expect(slug.endsWith('-')).toBe(false)
  })

  it('makes addresses the backend accepts', () => {
    for (const title of ['Coffee counter', 'Bestes Café?', 'a--b__c', '2026']) expect(matchesWhole(createChallengeBodySlugRegExp, slugFromTitle(title)), title).toBe(true)
  })

  it('has nothing to suggest for a title without letters or digits', () => {
    expect(slugFromTitle('?!')).toBe('')
  })
})
