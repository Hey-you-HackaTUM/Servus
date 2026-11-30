// The quest that is open in the editor, as a state machine without React: every step of editing is an action.

import type { MapFocus } from '../components/dashboard/QuestMap'
import type { LatLng } from '../domain/geo'
import type { Quest, QuestPlace, QuestStatus } from '../domain/quest'
import type { AddressHit } from './geocode'
import { PINNED_PLACE } from './places'
import { blankQuest } from './questDraft'

export type DraftState = {
  draft: Quest | null // the quest in the editor
  original: Quest | null // the stored quest it was opened from; null while a new quest is written
  picking: boolean // the next click on the map sets the place
  focus: MapFocus | null // where the map last flew to
  lastPlace: { id: string; place: QuestPlace; radius: number } | null // kept while a quest is set to "Anywhere"
}

export const NO_DRAFT: DraftState = { draft: null, original: null, picking: false, focus: null, lastPlace: null }

/** `at` is the time of the action: it names a new quest and tells one flight of the map from the next. */
export type DraftAction =
  | { type: 'edit'; quest: Quest; at: number }
  | { type: 'new'; place: QuestPlace | null; at: number }
  | { type: 'patch'; changes: Partial<Quest> }
  | { type: 'place'; place: QuestPlace; at: number }
  | { type: 'anywhere' }
  | { type: 'atPlace'; at: number }
  | { type: 'picking'; on: boolean }
  | { type: 'address'; position: LatLng; hit: AddressHit }
  | { type: 'status'; id: string; status: QuestStatus }
  | { type: 'close' }

export function draftReducer(state: DraftState, action: DraftAction): DraftState {
  const { draft } = state
  switch (action.type) {
    case 'edit': {
      const { quest } = action
      const focus = quest.place ? { position: quest.place.position, key: action.at } : state.focus
      return { ...state, draft: { ...quest }, original: quest, picking: false, focus }
    }
    case 'new': {
      const { place } = action
      const focus = place ? { position: place.position, key: action.at } : state.focus
      return { ...state, draft: blankQuest(place, action.at), original: null, picking: place === null, focus }
    }
    case 'patch':
      return draft ? { ...state, draft: { ...draft, ...action.changes } } : state
    case 'place': {
      const { place } = action
      return { ...state, draft: draft ? { ...draft, place } : draft, picking: false, focus: { position: place.position, key: action.at } }
    }
    case 'anywhere': {
      // remember the place, so switching back to "At a place" loses nothing
      const lastPlace = draft?.place ? { id: draft.id, place: draft.place, radius: draft.radius } : state.lastPlace
      return { ...state, draft: draft ? { ...draft, place: null, radius: 0 } : draft, picking: false, lastPlace }
    }
    case 'atPlace': {
      const last = state.lastPlace
      if (draft && !draft.place && last && last.id === draft.id) {
        return { ...state, draft: { ...draft, place: last.place, radius: last.radius }, focus: { position: last.place.position, key: action.at } }
      }
      return draft?.place ? state : { ...state, picking: true }
    }
    case 'picking':
      return { ...state, picking: action.on }
    case 'address': {
      // the answer of an address lookup: it only counts if the pin is still where it was looked up
      const place = draft?.place
      if (!draft || !place || place.position[0] !== action.position[0] || place.position[1] !== action.position[1]) return state
      const name = place.name === PINNED_PLACE ? action.hit.label : place.name
      return { ...state, draft: { ...draft, place: { ...place, name, address: action.hit.address } } }
    }
    case 'status': {
      if (draft?.id !== action.id) return state
      const original = state.original ? { ...state.original, status: action.status } : state.original
      return { ...state, draft: { ...draft, status: action.status }, original }
    }
    case 'close':
      return { ...state, draft: null, picking: false }
  }
}
