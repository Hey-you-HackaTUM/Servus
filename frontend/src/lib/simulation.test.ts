import { describe, expect, it } from 'vitest'
import type { Quest, StickerSpot } from '../domain/quest'
import { completeQuest, countScan, pickWeighted, scanAtSpot } from './simulation'

const spots: StickerSpot[] = [
  { id: 'A', name: 'A', position: [48.1, 11.5], scans: 10, completions: 4, questId: 'q1' },
  { id: 'B', name: 'B', position: [48.2, 11.6], scans: 30, completions: 0, questId: null },
  { id: 'C', name: 'C', position: [48.3, 11.7], scans: 60, completions: 9, questId: 'q2' },
]

describe('pickWeighted', () => {
  it('gives every item a share of the range as big as its scans', () => {
    expect(pickWeighted(spots, 0).id).toBe('A')
    expect(pickWeighted(spots, 0.1).id).toBe('A')
    expect(pickWeighted(spots, 0.11).id).toBe('B')
    expect(pickWeighted(spots, 0.4).id).toBe('B')
    expect(pickWeighted(spots, 0.41).id).toBe('C')
    expect(pickWeighted(spots, 0.999).id).toBe('C')
  })

  it('falls back to the last item when the numbers do not add up', () => {
    expect(pickWeighted(spots, 1.5).id).toBe('C')
  })
})

describe('scanAtSpot', () => {
  it('counts the scan at that sticker only', () => {
    const after = scanAtSpot(spots, 'B', false)
    expect(after.map((s) => s.scans)).toEqual([10, 31, 60])
    expect(after.map((s) => s.completions)).toEqual([4, 0, 9])
    expect(after[0]).toBe(spots[0])
  })

  it('counts a completed quest too', () => {
    expect(scanAtSpot(spots, 'A', true)[0]).toMatchObject({ scans: 11, completions: 5 })
  })

  it('leaves the list it was given alone', () => {
    scanAtSpot(spots, 'A', true)
    expect(spots[0].scans).toBe(10)
  })
})

describe('countScan', () => {
  const kpi = { joyTotal: 100, completionsToday: 10, scansToday: 50, scansDelta: 0.08 }

  it('always counts the scan', () => {
    expect(countScan(kpi, false)).toEqual({ joyTotal: 100, completionsToday: 10, scansToday: 51, scansDelta: 0.08 })
  })

  it('adds a joy point and a completion when the quest was done', () => {
    expect(countScan(kpi, true)).toEqual({ joyTotal: 101, completionsToday: 11, scansToday: 51, scansDelta: 0.08 })
  })
})

describe('completeQuest', () => {
  const quest = (id: string, trend: number[]): Quest => ({
    id,
    title: id,
    instruction: '',
    category: 'move',
    status: 'live',
    mechanic: 'checkin',
    config: { question: '', options: [], starter: '', imageSet: '' },
    place: null,
    radius: 0,
    schedule: 'always',
    goal: null,
    scans: 100,
    completions: 40,
    trend,
  })

  it('adds a scan, a completion and one to the current hour', () => {
    const [done, untouched] = completeQuest([quest('q1', [3, 5, 8]), quest('q2', [1])], 'q1')
    expect(done).toMatchObject({ scans: 101, completions: 41, trend: [3, 5, 9] })
    expect(untouched).toMatchObject({ scans: 100, completions: 40, trend: [1] })
  })

  it('leaves an empty trend empty', () => {
    expect(completeQuest([quest('q1', [])], 'q1')[0].trend).toEqual([])
  })
})
