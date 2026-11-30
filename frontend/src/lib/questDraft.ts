// The rules of editing a quest on the desk, without React: what a new quest looks like, what counts as
// edited, and what is stored on save.

import { defaultConfig } from '../domain/quest'
import type { Quest, QuestPlace, QuestStatus } from '../domain/quest'

const NEW_QUEST_RADIUS_M = 120

type EditableFields = Pick<Quest, 'title' | 'instruction' | 'category' | 'place' | 'radius' | 'schedule' | 'goal' | 'mechanic' | 'config'>

/** A quest nobody has filled in yet. Its id comes from the moment it was started. */
export function blankQuest(place: QuestPlace | null, startedAt: number): Quest {
  return {
    id: `q-${startedAt}`,
    title: '',
    instruction: '',
    category: 'talk',
    status: 'draft',
    place,
    radius: NEW_QUEST_RADIUS_M,
    schedule: 'always',
    goal: null,
    mechanic: 'checkin',
    config: defaultConfig('checkin'),
    scans: 0,
    completions: 0,
    trend: [],
  }
}

/** The fields a person edits, as text. Live numbers keep changing underneath and are not part of it. */
export function editableSnapshot(q: Quest): string {
  const { title, instruction, category, place, radius, schedule, goal, mechanic, config } = q
  return JSON.stringify({ title, instruction, category, place, radius, schedule, goal, mechanic, config })
}

/** Has the draft been edited since it was opened? A new quest has nothing to compare with. */
export function isDirty(draft: Quest | null, original: Quest | null): boolean {
  return draft !== null && original !== null && editableSnapshot(draft) !== editableSnapshot(original)
}

/** Work that must not be thrown away: edits to a stored quest, or a new quest that already has a title, text or place. */
export function hasUnsavedWork(draft: Quest, original: Quest | null): boolean {
  return original ? isDirty(draft, original) : Boolean(draft.title || draft.instruction || draft.place)
}

/**
 * What is stored on save: the latest stored quest (its live numbers moved on while the editor was open) with the
 * edited fields on top. The edited fields go through JSON, so the stored quest shares no object with the draft.
 */
export function savedQuest(draft: Quest, latest: Quest | undefined, status: QuestStatus | undefined): Quest {
  const edited: EditableFields = JSON.parse(editableSnapshot(draft))
  return { ...(latest ?? draft), ...edited, status: status ?? draft.status }
}

/** The stored quests after a save: a new quest goes on top, an edited one replaces its old version. */
export function withSaved(all: Quest[], saved: Quest, isNew: boolean): Quest[] {
  return isNew ? [saved, ...all] : all.map((q) => (q.id === saved.id ? saved : q))
}

/** What the map shows while editing: the draft instead of its stored version; a new quest once it has a place. */
export function questsOnMap(quests: Quest[], draft: Quest | null, isNew: boolean): Quest[] {
  if (!draft) return quests
  if (!isNew) return quests.map((q) => (q.id === draft.id ? draft : q))
  return draft.place ? [...quests, draft] : quests
}
