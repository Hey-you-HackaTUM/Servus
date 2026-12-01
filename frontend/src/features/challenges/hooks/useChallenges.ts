// Connects the quest desk to the real data behind the three hackaTUM challenges.
// Everything else on the desk is still mock data.

import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import {
  useGetAdminConfig,
  useGetModeration,
  useListCompliments,
  useListMemes,
  useListTags,
  useUpdateChallenge,
} from '../../../api/generated/admin/admin'
import { useGetChallenges, useGetCoffee, useGetMemeBoard } from '../../../api/generated/challenges/challenges'
import type { AdminCompliment, ChallengeUpdate } from '../../../api/generated/model'
import { POLL_FAST_MS } from '../../../api/polling'
import type { LatLng } from '../../../shared/lib/geo'
import type { Moment, Quest } from '../../quests/lib/quest'
import { CHALLENGES, isChallenge } from '../lib/challenges'
import type { LiveQuestId } from '../lib/challenges'
import { needsPerson } from '../../moderation/lib/needsPerson'

// The challenges have no place on the map: their moments are pinned to the campus in Garching.
const CAMPUS: LatLng = [48.2625, 11.6679]

const fromCompliment = (c: AdminCompliment): Moment => ({
  id: `compliment:${c.id}`,
  text: c.text,
  place: 'Compliment board',
  category: 'kindness',
  position: CAMPUS,
  heyYouToo: 0,
})

export function useChallenges() {
  const client = useQueryClient()
  const live = { query: { refetchInterval: POLL_FAST_MS } }
  const challenges = useGetChallenges(live)
  const compliments = useListCompliments(live)
  const memes = useListMemes(live)
  const board = useGetMemeBoard(live)
  const coffee = useGetCoffee(live)
  const tags = useListTags(undefined, live)
  const config = useGetAdminConfig()

  /** After any change, reload what is on screen. */
  const refresh = useCallback(() => client.invalidateQueries(), [client])

  const updateChallenge = useUpdateChallenge()

  // Approved compliments, shown on the live display
  const moments = useMemo(
    () => (compliments.data ?? []).filter((c) => c.status === 'approved').map(fromCompliment),
    [compliments.data],
  )
  const moderation = useGetModeration(live)
  const reviewCount = (moderation.data?.items ?? []).filter(needsPerson).length

  const change = (questId: string, data: ChallengeUpdate) =>
    isChallenge(questId) ? updateChallenge.mutateAsync({ slug: CHALLENGES[questId].slug, data }) : Promise.resolve()

  const approvedCompliments = (compliments.data ?? []).filter((c) => c.status === 'approved').length
  const votes = board.data?.votes ?? 0
  const cups = coffee.data?.total ?? 0
  const hours = coffee.data?.hours

  /** Shows real texts, state and counts on the quest entries of the three challenges. */
  const withLiveData = useCallback(
    (quest: Quest): Quest => {
      if (!isChallenge(quest.id)) return quest
      const challenge = challenges.data?.[CHALLENGES[quest.id].slug]
      const done: Record<LiveQuestId, number> = { 'hack-memes': votes, 'hack-coffee': cups, 'hack-kind': approvedCompliments }
      return {
        ...quest,
        title: challenge?.title ?? quest.title,
        instruction: challenge?.instruction ?? quest.instruction,
        status: challenge ? (challenge.paused ? 'paused' : 'live') : quest.status,
        completions: done[quest.id],
        scans: (tags.data ?? []).filter((t) => t.quest === quest.id).reduce((sum, t) => sum + t.scans, 0),
        trend: quest.id === 'hack-coffee' && hours ? hours.slice(-12) : [],
      }
    },
    [challenges.data, tags.data, votes, cups, approvedCompliments, hours],
  )

  // Where the QR code on the live display points to
  const joinUrl = `${config.data?.public_url.replace(/\/$/, '') || window.location.origin}/rathaus`
  const offline = challenges.isError || compliments.isError || memes.isError

  return { moments, reviewCount, withLiveData, joinUrl, offline, refresh, change }
}
