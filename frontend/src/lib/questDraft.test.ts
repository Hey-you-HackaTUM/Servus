import { describe, expect, it } from 'vitest'
import type { Quest, QuestPlace } from '../domain/quest'
import { blankQuest, editableSnapshot, hasUnsavedWork, isDirty, questsOnMap, savedQuest, withSaved } from './questDraft'

const place: QuestPlace = { name: 'Marienplatz', position: [48.1374, 11.5755] }
const stored: Quest = {
  id: 'valentin',
  title: 'Tell a joke',
  instruction: 'At the fountain.',
  category: 'smile',
  status: 'live',
  mechanic: 'text',
  config: { question: 'Your line?', options: [], starter: '', imageSet: '' },
  place,
  radius: 120,
  schedule: 'always',
  goal: null,
  scans: 388,
  completions: 201,
  trend: [6, 9, 14],
}

describe('blankQuest', () => {
  it('is an empty check-in draft with an id from the moment it was started', () => {
    expect(blankQuest(null, 1795942800000)).toEqual({
      id: 'q-1795942800000',
      title: '',
      instruction: '',
      category: 'talk',
      status: 'draft',
      place: null,
      radius: 120,
      schedule: 'always',
      goal: null,
      mechanic: 'checkin',
      config: { question: '', options: [], starter: '', imageSet: '' },
      scans: 0,
      completions: 0,
      trend: [],
    })
  })

  it('can start at a place', () => {
    expect(blankQuest(place, 1).place).toBe(place)
  })
})

describe('editableSnapshot', () => {
  it('holds the edited fields in a fixed order and nothing else', () => {
    expect(JSON.parse(editableSnapshot(stored))).toEqual({
      title: 'Tell a joke',
      instruction: 'At the fountain.',
      category: 'smile',
      place: { name: 'Marienplatz', position: [48.1374, 11.5755] },
      radius: 120,
      schedule: 'always',
      goal: null,
      mechanic: 'text',
      config: { question: 'Your line?', options: [], starter: '', imageSet: '' },
    })
    expect(Object.keys(JSON.parse(editableSnapshot(stored)))).toEqual(['title', 'instruction', 'category', 'place', 'radius', 'schedule', 'goal', 'mechanic', 'config'])
  })
})

describe('isDirty', () => {
  it('is false right after opening a quest', () => {
    expect(isDirty({ ...stored }, stored)).toBe(false)
  })

  it('notices an edit, also deep inside the config or the place', () => {
    expect(isDirty({ ...stored, title: 'Tell two jokes' }, stored)).toBe(true)
    expect(isDirty({ ...stored, config: { ...stored.config, question: 'Other?' } }, stored)).toBe(true)
    expect(isDirty({ ...stored, place: { ...place, address: 'Marienplatz 8' } }, stored)).toBe(true)
    expect(isDirty({ ...stored, goal: { label: 'Laugh', target: 10, unit: 'jokes' } }, stored)).toBe(true)
  })

  it('ignores the live numbers and the status', () => {
    expect(isDirty({ ...stored, scans: 400, completions: 210, trend: [1], status: 'paused' }, stored)).toBe(false)
  })

  it('is false without a draft and for a new quest', () => {
    expect(isDirty(null, stored)).toBe(false)
    expect(isDirty(blankQuest(null, 1), null)).toBe(false)
  })
})

describe('hasUnsavedWork', () => {
  it('follows the edits for a stored quest', () => {
    expect(hasUnsavedWork({ ...stored }, stored)).toBe(false)
    expect(hasUnsavedWork({ ...stored, title: 'Changed' }, stored)).toBe(true)
  })

  it('counts a new quest once it has a title, a text or a place', () => {
    const blank = blankQuest(null, 1)
    expect(hasUnsavedWork(blank, null)).toBe(false)
    expect(hasUnsavedWork({ ...blank, title: 'A' }, null)).toBe(true)
    expect(hasUnsavedWork({ ...blank, instruction: 'Do it.' }, null)).toBe(true)
    expect(hasUnsavedWork(blankQuest(place, 1), null)).toBe(true)
    expect(hasUnsavedWork({ ...blank, category: 'move', radius: 300 }, null)).toBe(false)
  })
})

describe('savedQuest', () => {
  it('puts the edited fields on the latest stored quest, whose live numbers have moved on', () => {
    const draft: Quest = { ...stored, title: 'Tell two jokes', scans: 388 }
    const latest: Quest = { ...stored, scans: 395, completions: 204, trend: [6, 9, 17] }
    const saved = savedQuest(draft, latest, undefined)
    expect(saved).toEqual({ ...latest, title: 'Tell two jokes' })
    expect(Object.keys(saved)).toEqual(Object.keys(latest))
  })

  it('keeps the status of the draft unless a new one is given', () => {
    expect(savedQuest({ ...stored, status: 'paused' }, stored, undefined).status).toBe('paused')
    expect(savedQuest({ ...stored, status: 'draft' }, stored, 'live').status).toBe('live')
  })

  it('stores a new quest as it is', () => {
    const draft = { ...blankQuest(place, 5), title: 'Wave' }
    expect(savedQuest(draft, undefined, 'draft')).toEqual(draft)
  })

  it('shares no object with the draft', () => {
    const draft: Quest = { ...stored, goal: { label: 'Laugh', target: 10, unit: 'jokes' } }
    const saved = savedQuest(draft, stored, undefined)
    expect(saved.place).toEqual(draft.place)
    expect(saved.place).not.toBe(draft.place)
    expect(saved.config).not.toBe(draft.config)
    expect(saved.goal).not.toBe(draft.goal)
  })

  it('drops what JSON cannot hold: unset place details vanish', () => {
    const draft: Quest = { ...stored, place: { ...place, source: undefined } }
    const saved = savedQuest(draft, stored, undefined)
    expect(saved.place && 'source' in saved.place).toBe(false)
  })
})

describe('withSaved', () => {
  const other: Quest = { ...stored, id: 'door' }

  it('puts a new quest on top', () => {
    const fresh = blankQuest(null, 9)
    expect(withSaved([stored, other], fresh, true)).toEqual([fresh, stored, other])
  })

  it('replaces an edited quest in place', () => {
    const edited = { ...other, title: 'Hold it' }
    expect(withSaved([stored, other], edited, false)).toEqual([stored, edited])
  })
})

describe('questsOnMap', () => {
  const other: Quest = { ...stored, id: 'door', place: null }

  it('shows the stored quests when nothing is edited', () => {
    const quests = [stored, other]
    expect(questsOnMap(quests, null, false)).toBe(quests)
  })

  it('shows the draft instead of its stored version', () => {
    const draft = { ...stored, title: 'Editing' }
    expect(questsOnMap([stored, other], draft, false)).toEqual([draft, other])
  })

  it('adds a new quest once it has a place', () => {
    const quests = [stored, other]
    expect(questsOnMap(quests, blankQuest(null, 1), true)).toBe(quests)
    const placed = blankQuest(place, 1)
    expect(questsOnMap(quests, placed, true)).toEqual([stored, other, placed])
  })
})
