import { useCallback, useMemo } from 'react'
import { getAdminConfig, getAdminEntries, getState } from '../api/client'
import type { ChallengeSlug, Entry } from '../api/client'
import type { LatLng, Moment, Quest } from '../mocks/dashboardData'
import { usePolling } from './usePolling'

// Connects the quest desk to the real challenges. Everything else on the desk is still mock data.

// The digital wall has no real place yet: moments are pinned to the hackathon campus in Garching.
const CAMPUS: LatLng = [48.2625, 11.6679]

const SOURCE: Record<Entry['challenge'], { place: string; category: Moment['category'] }> = {
  meme: { place: 'Meme challenge', category: 'smile' },
  compliments: { place: 'Compliment board', category: 'kindness' },
}

const toMoment = (e: Entry): Moment => ({
  id: String(e.id),
  text: e.text,
  ...SOURCE[e.challenge],
  position: CAMPUS,
  createdAt: e.created_at,
  heyYouToo: e.reactions,
  status: e.status,
})

export const isChallenge = (id: string): id is ChallengeSlug => id === 'meme' || id === 'coffee' || id === 'compliments'

async function load() {
  const [state, entries, config] = await Promise.all([getState(), getAdminEntries(), getAdminConfig()])
  return { state, entries, config }
}

export function useChallenges() {
  const { data, offline, refresh } = usePolling(load, 3000)
  const moments = useMemo(() => (data?.entries ?? []).map(toMoment), [data])

  /** Shows real status and counts on the quest entries of the three challenges. */
  const withLiveData = useCallback(
    (quest: Quest): Quest => {
      if (!data || !isChallenge(quest.id)) return quest
      const board = data.state[quest.id]
      return {
        ...quest,
        status: board.paused ? 'paused' : 'live',
        completions: 'cups' in board ? board.cups : board.count,
      }
    },
    [data],
  )

  // Where the QR code on the live display points to
  const joinUrl = `${data?.config.public_url.replace(/\/$/, '') || window.location.origin}/rathaus`

  return { moments, withLiveData, joinUrl, offline, refresh }
}
