import { useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { LatLng } from '../../../shared/lib/geo'
import type { Quest, QuestPlace, QuestStatus } from '../lib/quest'
import { isChallenge } from '../../challenges/lib/challenges'
import { TRY_AGAIN } from '../../../shared/lib/messages'
import { knownPlaces } from '../lib/places'
import { hasUnsavedWork, questsOnMap, savedQuest, withSaved } from '../lib/questDraft'
import type { OpenData } from '../lib/openData'
import { stickerSpots } from '../mocks/dashboardData'
import type { useChallenges } from '../../challenges/hooks/useChallenges'
import { useLater } from '../../../shared/hooks/useLater'
import { useQuestDraft } from './useQuestDraft'
import { useToast } from '../../../shared/hooks/useToast'

const SAVED_HIGHLIGHT_MS = 1800 // how long a quest stays highlighted after saving

type Args = {
  quests: Quest[] // the stored quests, with the live data of the three challenges
  setQuests: Dispatch<SetStateAction<Quest[]>>
  challenges: Pick<ReturnType<typeof useChallenges>, 'change' | 'refresh'>
  openData: OpenData
}

export type Desk = ReturnType<typeof useDesk>

/**
 * The quest desk at work: the quest in the editor, what the map and the column show, and the actions that
 * create, save and pause quests. The three challenges are saved to the backend, everything else stays in the browser.
 */
export function useDesk({ quests, setQuests, challenges, openData }: Args) {
  const editing = useQuestDraft(() => knownPlaces(openData.ratschbankerl, stickerSpots, openData.fountains))
  const { draft, original, isNew, dirty, picking, focus } = editing
  const { toast, flash } = useToast()
  const later = useLater()
  const [layers, setLayers] = useState({ ratschbankerl: false, fountains: false })
  const [zones, setZones] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [reviewOpen, setReviewOpen] = useState(false)

  const report = (request: Promise<unknown>, success?: string) =>
    request
      .then(() => success && flash(success))
      .catch(() => flash(TRY_AGAIN))
      .finally(challenges.refresh)

  // A quest that is opened gets the column and the map to itself.
  const makeRoom = () => {
    setReviewOpen(false)
    setZones(false)
  }

  const editQuest = (id: string) => {
    const quest = quests.find((q) => q.id === id)
    if (!quest) return
    editing.edit(quest)
    makeRoom()
  }

  const newQuest = () => {
    editing.startNew()
    makeRoom()
  }

  const setPlace = (place: QuestPlace) => {
    if (!draft) makeRoom() // a place chosen on the map starts a new quest there
    editing.setPlace(place)
  }

  const pickOnMap = (position: LatLng) => {
    editing.dropPin(position)
    editing.setPicking(false)
  }

  // A click on a quest pin: while placing, it means "here"; with unsaved work open, it must not throw it away.
  const selectOnMap = (id: string) => {
    if (draft && picking) {
      const target = quests.find((q) => q.id === id)
      if (target?.place) editing.dropPin(target.place.position)
      editing.setPicking(false)
      return
    }
    if (draft && draft.id !== id && hasUnsavedWork(draft, original)) {
      flash('Save or discard this quest first.')
      return
    }
    editQuest(id)
  }

  const save = (status?: QuestStatus) => {
    if (!draft) return
    const saved = savedQuest(
      draft,
      quests.find((q) => q.id === draft.id),
      status,
    )
    setQuests((all) => withSaved(all, saved, isNew))
    if (isChallenge(saved.id)) {
      report(
        challenges.change(saved.id, {
          title: saved.title.trim(),
          instruction: saved.instruction,
          paused: saved.status !== 'live',
        }),
        'Saved. The public pages show it now.',
      )
    }
    editing.close()
    setHoveredId(saved.id)
    later(() => setHoveredId((h) => (h === saved.id ? null : h)), SAVED_HIGHLIGHT_MS)
    if (!isChallenge(saved.id)) {
      flash(isNew && saved.status === 'live' ? 'Quest is live. 20 stickers are ready to print.' : isNew ? 'Saved as draft.' : 'Changes saved.')
    }
  }

  const toggleStatus = (id: string) => {
    const quest = quests.find((q) => q.id === id)
    if (!quest || quest.status === 'draft') return
    const status: QuestStatus = quest.status === 'live' ? 'paused' : 'live'
    setQuests((all) => all.map((q) => (q.id === id ? { ...q, status } : q)))
    editing.setStatus(id, status)
    const message = status === 'paused' ? 'Paused. Stickers now show “back soon”.' : 'Live again.'
    if (isChallenge(id)) report(challenges.change(id, { paused: status !== 'live' }), message)
    else flash(message)
  }

  return {
    draft,
    isNew,
    dirty,
    picking,
    focus,
    mapQuests: questsOnMap(quests, draft, isNew),
    layers,
    zones,
    hoveredId,
    reviewOpen,
    toast,
    editQuest,
    newQuest,
    patch: editing.patch,
    startPicking: () => editing.setPicking(true),
    setAtPlace: editing.setAtPlace,
    setAnywhere: editing.setAnywhere,
    closeEditor: editing.close,
    save,
    toggleStatus,
    setPlace,
    pickOnMap,
    dropPin: editing.dropPin,
    selectOnMap,
    setHoveredId,
    toggleZones: () => setZones((z) => !z),
    toggleLayer: (layer: 'ratschbankerl' | 'fountains') => setLayers((l) => ({ ...l, [layer]: !l[layer] })),
    openReview: () => setReviewOpen(true),
    closeReview: () => setReviewOpen(false),
  }
}
