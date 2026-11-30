import { describe, expect, it } from 'vitest'
import { ChallengeSlug } from '../../../api/generated/model'
import { STICKER_QUEST, quests } from '../../quests/mocks/dashboardData'
import { CHALLENGES, CHALLENGE_LIST, isChallenge } from './challenges'
import { overviewUrl } from './overviewUrl'

// These strings are printed on posters, stored by the backend or typed into address bars.
// If one of these tests fails, the change breaks something outside this repository.

describe('the challenge table', () => {
  it('keeps every name of every challenge', () => {
    expect(CHALLENGES).toEqual({
      'hack-memes': {
        slug: 'memes',
        scene: 'memes',
        sticker: 'meme',
        icon: 'meme',
        screen: { label: 'Meme battle', join: 'Vote for the funniest meme' },
        phone: { label: 'Memes', join: 'Vote or upload a meme' },
        unit: 'votes',
      },
      'hack-coffee': {
        slug: 'coffee',
        scene: 'coffee',
        sticker: 'coffee',
        icon: 'coffee',
        screen: { label: 'Coffee counter', join: 'Got a coffee? Count it' },
        phone: { label: 'Coffee', join: 'Count a coffee' },
        unit: 'coffees',
      },
      'hack-kind': {
        slug: 'compliments',
        scene: 'kind',
        sticker: 'compliment',
        icon: 'heart',
        screen: { label: 'Compliment board', join: 'Write a compliment' },
        phone: { label: 'Compliments', join: 'Write a compliment' },
        unit: 'compliments shown',
      },
    })
  })

  it('lists them in the order of the tabs and of the keys 1 2 3', () => {
    expect(Object.keys(CHALLENGES)).toEqual(['hack-memes', 'hack-coffee', 'hack-kind'])
    expect(CHALLENGE_LIST.map((c) => c.scene)).toEqual(['memes', 'coffee', 'kind'])
    expect(CHALLENGE_LIST).toEqual(Object.values(CHALLENGES))
  })

  it('covers exactly the challenges the backend knows', () => {
    expect(CHALLENGE_LIST.map((c) => c.slug)).toEqual(Object.values(ChallengeSlug))
  })
})

describe('addresses built from the table', () => {
  it('keeps the printed sticker addresses', () => {
    expect(CHALLENGE_LIST.map((c) => `/${c.sticker}`)).toEqual(['/meme', '/coffee', '/compliment'])
  })

  it('opens the overview on one challenge, with a note after sending something', () => {
    expect(CHALLENGE_LIST.map((c) => overviewUrl(c.scene))).toEqual(['/screen?scene=memes', '/screen?scene=coffee', '/screen?scene=kind'])
    expect(overviewUrl('kind', true)).toBe('/screen?scene=kind&sent=1')
    expect(overviewUrl('memes', false)).toBe('/screen?scene=memes')
  })
})

describe('isChallenge', () => {
  it('knows the three real challenges by their quest id', () => {
    expect(isChallenge('hack-memes')).toBe(true)
    expect(isChallenge('hack-coffee')).toBe(true)
    expect(isChallenge('hack-kind')).toBe(true)
  })

  it('says no to mock quests, new quests and the other spellings', () => {
    for (const id of ['meme-week', 'stairway', 'q-1764400000000', 'memes', 'coffee', 'kind', 'compliments', 'MEME', ''])
      expect(isChallenge(id)).toBe(false)
  })
})

describe('the offline fallback in the mocks', () => {
  it('has a quest for every challenge', () => {
    const ids = quests.map((q) => q.id)
    for (const questId of Object.keys(CHALLENGES)) expect(ids).toContain(questId)
  })

  it('leads each sticker code to its challenge', () => {
    expect(STICKER_QUEST.MEME).toBe('hack-memes')
    expect(STICKER_QUEST.COFFEE).toBe('hack-coffee')
    expect(STICKER_QUEST.COMPLIMENT).toBe('hack-kind')
    for (const [questId, challenge] of Object.entries(CHALLENGES)) expect(STICKER_QUEST[challenge.sticker.toUpperCase()]).toBe(questId)
  })
})
