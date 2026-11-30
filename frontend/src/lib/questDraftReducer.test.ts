import { describe, expect, it } from 'vitest'
import type { Quest, QuestPlace } from '../domain/quest'
import { NO_DRAFT, draftReducer } from './questDraftReducer'
import type { DraftAction, DraftState } from './questDraftReducer'

const marienplatz: QuestPlace = { name: 'Marienplatz', position: [48.1374, 11.5755] }
const odeonsplatz: QuestPlace = { name: 'Odeonsplatz', position: [48.1426, 11.5776], address: 'Odeonsplatz 1' }
const stored: Quest = {
  id: 'valentin',
  title: 'Tell a joke',
  instruction: 'At the fountain.',
  category: 'smile',
  status: 'live',
  mechanic: 'text',
  config: { question: 'Your line?', options: [], starter: '', imageSet: '' },
  place: marienplatz,
  radius: 120,
  schedule: 'always',
  goal: null,
  scans: 388,
  completions: 201,
  trend: [6, 9, 14],
}
const anywhere: Quest = { ...stored, id: 'door', place: null, radius: 0 }

const after = (...actions: DraftAction[]): DraftState => actions.reduce(draftReducer, NO_DRAFT)
const hit = { label: 'Rathaus', address: 'Marienplatz 8, 80331 München', position: marienplatz.position }

describe('opening a quest', () => {
  it('edits a copy, remembers the stored quest and flies to its place', () => {
    const state = after({ type: 'edit', quest: stored, at: 100 })
    expect(state.draft).toEqual(stored)
    expect(state.draft).not.toBe(stored)
    expect(state.original).toBe(stored)
    expect(state.picking).toBe(false)
    expect(state.focus).toEqual({ position: marienplatz.position, key: 100 })
  })

  it('leaves the map where it is for a quest without a place', () => {
    const state = after({ type: 'edit', quest: stored, at: 100 }, { type: 'edit', quest: anywhere, at: 200 })
    expect(state.focus).toEqual({ position: marienplatz.position, key: 100 })
  })

  it('stops waiting for a click on the map', () => {
    expect(after({ type: 'new', place: null, at: 1 }, { type: 'edit', quest: stored, at: 2 }).picking).toBe(false)
  })
})

describe('starting a new quest', () => {
  it('is blank, has no stored version and waits for a click on the map', () => {
    const state = after({ type: 'new', place: null, at: 1795942800000 })
    expect(state.draft).toMatchObject({ id: 'q-1795942800000', title: '', status: 'draft', place: null, radius: 120 })
    expect(state.original).toBeNull()
    expect(state.picking).toBe(true)
    expect(state.focus).toBeNull()
  })

  it('starts at a place when one was chosen on the map, and flies there', () => {
    const state = after({ type: 'new', place: marienplatz, at: 7 })
    expect(state.draft?.place).toBe(marienplatz)
    expect(state.picking).toBe(false)
    expect(state.focus).toEqual({ position: marienplatz.position, key: 7 })
  })

  it('forgets the stored quest of the editor before', () => {
    expect(after({ type: 'edit', quest: stored, at: 1 }, { type: 'new', place: null, at: 2 }).original).toBeNull()
  })
})

describe('editing', () => {
  it('changes fields of the draft only', () => {
    const state = after({ type: 'edit', quest: stored, at: 1 }, { type: 'patch', changes: { title: 'Two jokes', radius: 300 } })
    expect(state.draft).toMatchObject({ title: 'Two jokes', radius: 300, instruction: 'At the fountain.' })
    expect(state.original).toBe(stored)
  })

  it('does nothing while no quest is open', () => {
    expect(after({ type: 'patch', changes: { title: 'x' } })).toBe(NO_DRAFT)
  })

  it('closes the editor but keeps where the map is', () => {
    const state = after({ type: 'new', place: marienplatz, at: 3 }, { type: 'close' })
    expect(state.draft).toBeNull()
    expect(state.picking).toBe(false)
    expect(state.focus).toEqual({ position: marienplatz.position, key: 3 })
  })
})

describe('choosing a place', () => {
  it('sets it, stops picking and flies there', () => {
    const state = after({ type: 'new', place: null, at: 1 }, { type: 'place', place: odeonsplatz, at: 2 })
    expect(state.draft?.place).toBe(odeonsplatz)
    expect(state.picking).toBe(false)
    expect(state.focus).toEqual({ position: odeonsplatz.position, key: 2 })
  })

  it('can wait for a click on the map and stop waiting', () => {
    const open = after({ type: 'edit', quest: stored, at: 1 })
    const waiting = draftReducer(open, { type: 'picking', on: true })
    expect(waiting.picking).toBe(true)
    expect(draftReducer(waiting, { type: 'picking', on: false }).picking).toBe(false)
  })
})

describe('"Anywhere" and back', () => {
  it('takes the place away and sets the radius to 0', () => {
    const state = after({ type: 'edit', quest: stored, at: 1 }, { type: 'picking', on: true }, { type: 'anywhere' })
    expect(state.draft).toMatchObject({ place: null, radius: 0 })
    expect(state.picking).toBe(false)
  })

  it('brings the place and the radius back, and flies there', () => {
    const state = after({ type: 'edit', quest: { ...stored, radius: 250 }, at: 1 }, { type: 'anywhere' }, { type: 'atPlace', at: 9 })
    expect(state.draft).toMatchObject({ place: marienplatz, radius: 250 })
    expect(state.focus).toEqual({ position: marienplatz.position, key: 9 })
    expect(state.picking).toBe(false)
  })

  it('does not give one quest the place of another', () => {
    const state = after({ type: 'edit', quest: stored, at: 1 }, { type: 'anywhere' }, { type: 'edit', quest: anywhere, at: 2 }, { type: 'atPlace', at: 3 })
    expect(state.draft?.place).toBeNull()
    expect(state.picking).toBe(true)
  })

  it('waits for a click on the map when there is no place to bring back', () => {
    expect(after({ type: 'edit', quest: anywhere, at: 1 }, { type: 'atPlace', at: 2 }).picking).toBe(true)
  })

  it('changes nothing when the quest already has a place', () => {
    const open = after({ type: 'edit', quest: stored, at: 1 })
    expect(draftReducer(open, { type: 'atPlace', at: 2 })).toBe(open)
  })

  it('keeps the remembered place when "Anywhere" is chosen twice', () => {
    const state = after({ type: 'edit', quest: stored, at: 1 }, { type: 'anywhere' }, { type: 'anywhere' }, { type: 'atPlace', at: 2 })
    expect(state.draft?.place).toBe(marienplatz)
  })
})

describe('the answer of an address lookup', () => {
  const pinned: QuestPlace = { name: 'Pinned place', position: marienplatz.position }

  it('names a plain pin and adds the address', () => {
    const state = after({ type: 'new', place: pinned, at: 1 }, { type: 'address', position: pinned.position, hit })
    expect(state.draft?.place).toEqual({ name: 'Rathaus', position: pinned.position, address: 'Marienplatz 8, 80331 München' })
  })

  it('keeps a name the place already has', () => {
    const state = after({ type: 'edit', quest: stored, at: 1 }, { type: 'address', position: marienplatz.position, hit })
    expect(state.draft?.place).toEqual({ ...marienplatz, address: 'Marienplatz 8, 80331 München' })
  })

  it('is ignored when the pin has moved on, the place is gone or the editor is closed', () => {
    const moved = after({ type: 'edit', quest: stored, at: 1 }, { type: 'place', place: odeonsplatz, at: 2 })
    expect(draftReducer(moved, { type: 'address', position: marienplatz.position, hit })).toBe(moved)
    const nowhere = after({ type: 'edit', quest: stored, at: 1 }, { type: 'anywhere' })
    expect(draftReducer(nowhere, { type: 'address', position: marienplatz.position, hit })).toBe(nowhere)
    expect(draftReducer(NO_DRAFT, { type: 'address', position: marienplatz.position, hit })).toBe(NO_DRAFT)
  })
})

describe('pausing the quest that is open', () => {
  it('changes the status in the draft and in what it is compared with, so it does not count as an edit', () => {
    const state = after({ type: 'edit', quest: stored, at: 1 }, { type: 'patch', changes: { title: 'Edited' } }, { type: 'status', id: 'valentin', status: 'paused' })
    expect(state.draft).toMatchObject({ status: 'paused', title: 'Edited' })
    expect(state.original).toEqual({ ...stored, status: 'paused' })
  })

  it('ignores another quest', () => {
    const open = after({ type: 'edit', quest: stored, at: 1 })
    expect(draftReducer(open, { type: 'status', id: 'door', status: 'paused' })).toBe(open)
    expect(draftReducer(NO_DRAFT, { type: 'status', id: 'door', status: 'paused' })).toBe(NO_DRAFT)
  })
})
