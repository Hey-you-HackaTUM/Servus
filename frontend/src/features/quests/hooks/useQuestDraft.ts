import { useReducer } from 'react'
import type { LatLng } from '../../../shared/lib/geo'
import type { Quest, QuestPlace, QuestStatus } from '../lib/quest'
import { reverseAddress } from '../lib/geocode'
import { placeNameNear } from '../lib/places'
import type { NamedPlace } from '../lib/places'
import { isDirty } from '../lib/questDraft'
import { NO_DRAFT, draftReducer } from '../lib/questDraftReducer'

/**
 * The quest that is open in the editor: its fields, whether the map is waiting for a click, and where the map
 * should fly to. `knownPlaces` are asked for when a pin is dropped, to name it after what is nearby.
 */
export function useQuestDraft(knownPlaces: () => NamedPlace[]) {
  const [state, dispatch] = useReducer(draftReducer, NO_DRAFT)
  const { draft, original, picking, focus } = state

  // Look up a real address for a place (keeps track of where the stickers are).
  const lookUpAddress = (place: QuestPlace) => {
    if (place.address) return
    reverseAddress(place.position).then((hit) => {
      if (hit) dispatch({ type: 'address', position: place.position, hit })
    })
  }

  return {
    draft,
    isNew: draft !== null && original === null,
    dirty: isDirty(draft, original),
    original,
    picking,
    focus,
    edit: (quest: Quest) => dispatch({ type: 'edit', quest, at: Date.now() }),
    startNew: () => dispatch({ type: 'new', place: null, at: Date.now() }),
    patch: (changes: Partial<Quest>) => dispatch({ type: 'patch', changes }),
    /** A place that already has a name (address search, open data, a sticker spot). Without a draft it starts a new quest there. */
    setPlace: (place: QuestPlace) => {
      dispatch({ type: draft ? 'place' : 'new', place, at: Date.now() })
      lookUpAddress(place)
    },
    /** A pin dropped or dragged on the map: it gets its name from what is nearby. */
    dropPin: (position: LatLng) => {
      const place = { name: placeNameNear(position, knownPlaces()), position }
      dispatch({ type: 'patch', changes: { place } })
      lookUpAddress(place)
    },
    setAnywhere: () => dispatch({ type: 'anywhere' }),
    setAtPlace: () => dispatch({ type: 'atPlace', at: Date.now() }),
    setPicking: (on: boolean) => dispatch({ type: 'picking', on }),
    setStatus: (id: string, status: QuestStatus) => dispatch({ type: 'status', id, status }),
    close: () => dispatch({ type: 'close' }),
  }
}
