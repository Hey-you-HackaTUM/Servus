// The steps of the desk's mock simulation: one sticker scan at a time, sometimes ending in a completed quest.

import type { Quest, StickerSpot } from '../domain/quest'

/** Picks an item with a chance proportional to its scans. `random` is a number from 0 (inclusive) to 1 (exclusive). */
export function pickWeighted<T extends { scans: number }>(items: T[], random: number): T {
  const total = items.reduce((sum, i) => sum + i.scans, 0)
  let r = random * total
  for (const item of items) {
    r -= item.scans
    if (r <= 0) return item
  }
  return items[items.length - 1]
}

/** One more scan at a sticker, and one more completed quest there if it ended in one. */
export function scanAtSpot(spots: StickerSpot[], spotId: string, completed: boolean): StickerSpot[] {
  return spots.map((s) => (s.id === spotId ? { ...s, scans: s.scans + 1, completions: s.completions + (completed ? 1 : 0) } : s))
}

/** The same scan in the city-wide numbers. */
export function countScan<K extends { scansToday: number; completionsToday: number; joyTotal: number }>(kpi: K, completed: boolean): K {
  return {
    ...kpi,
    scansToday: kpi.scansToday + 1,
    completionsToday: kpi.completionsToday + (completed ? 1 : 0),
    joyTotal: kpi.joyTotal + (completed ? 1 : 0),
  }
}

/** A completed quest: one more scan and completion, and one more in the current hour of its trend. */
export function completeQuest(quests: Quest[], questId: string): Quest[] {
  return quests.map((q) =>
    q.id === questId
      ? {
          ...q,
          scans: q.scans + 1,
          completions: q.completions + 1,
          trend: q.trend.length ? [...q.trend.slice(0, -1), q.trend[q.trend.length - 1] + 1] : q.trend,
        }
      : q,
  )
}
