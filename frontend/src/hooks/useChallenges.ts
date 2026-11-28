// Connects the quest desk to the real data behind the three hackaTUM challenges.
// Everything else on the desk is still mock data.

import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import {
  useApproveCompliment,
  useDeleteCompliment,
  useDeleteMeme,
  useGetAdminConfig,
  useListCompliments,
  useListMemes,
  useListTags,
  useUpdateChallenge,
  useUpdateMeme,
} from '../api/generated/admin/admin'
import { useGetChallenges, useGetCoffee, useGetMemeBoard } from '../api/generated/challenges/challenges'
import type { AdminCompliment, AdminMeme, ChallengeUpdate } from '../api/generated/model'
import { LIVE_QUESTS, isChallenge } from '../lib/challenges'
import type { LatLng, Moment, Quest } from '../mocks/dashboardData'

// The challenges have no place on the map: their moments are pinned to the campus in Garching.
const CAMPUS: LatLng = [48.2625, 11.6679]
const EVERY_MS = 3000

const fromCompliment = (c: AdminCompliment): Moment => ({
  id: `compliment:${c.id}`,
  text: c.text,
  place: 'Compliment board',
  category: 'kindness',
  position: CAMPUS,
  createdAt: c.created_at,
  heyYouToo: 0,
  status: c.status,
})

const fromMeme = (m: AdminMeme): Moment => ({
  id: `meme:${m.id}`,
  text: m.title,
  image: m.src,
  place: 'Meme battle',
  category: 'smile',
  position: CAMPUS,
  createdAt: m.created_at,
  heyYouToo: 0,
  status: m.status,
})

export function useChallenges() {
  const client = useQueryClient()
  const live = { query: { refetchInterval: EVERY_MS } }
  const challenges = useGetChallenges(live)
  const compliments = useListCompliments(live)
  const memes = useListMemes(live)
  const board = useGetMemeBoard(live)
  const coffee = useGetCoffee(live)
  const tags = useListTags(undefined, live)
  const config = useGetAdminConfig()

  /** After any change, reload what is on screen. */
  const refresh = useCallback(() => client.invalidateQueries(), [client])

  const approveCompliment = useApproveCompliment()
  const deleteCompliment = useDeleteCompliment()
  const updateMeme = useUpdateMeme()
  const deleteMeme = useDeleteMeme()
  const updateChallenge = useUpdateChallenge()

  // Review: compliments (all states) and meme uploads that wait for a decision
  const moments = useMemo(
    () => [
      ...(compliments.data ?? []).map(fromCompliment),
      ...(memes.data ?? []).filter((m) => m.status === 'pending').map(fromMeme),
    ],
    [compliments.data, memes.data],
  )

  const parse = (momentId: string) => {
    const [kind, id] = momentId.split(':')
    return { kind, id }
  }

  const approve = (momentId: string, text: string) => {
    const { kind, id } = parse(momentId)
    return kind === 'meme'
      ? updateMeme.mutateAsync({ memeId: id, data: { status: 'approved' } })
      : approveCompliment.mutateAsync({ complimentId: id, data: { text } })
  }
  const remove = (momentId: string) => {
    const { kind, id } = parse(momentId)
    return kind === 'meme' ? deleteMeme.mutateAsync({ memeId: id }) : deleteCompliment.mutateAsync({ complimentId: id })
  }
  const change = (questId: string, data: ChallengeUpdate) =>
    isChallenge(questId) ? updateChallenge.mutateAsync({ slug: LIVE_QUESTS[questId], data }) : Promise.resolve()

  const approvedCompliments = (compliments.data ?? []).filter((c) => c.status === 'approved').length
  const votes = board.data?.votes ?? 0
  const cups = coffee.data?.total ?? 0
  const hours = coffee.data?.hours

  /** Shows real texts, state and counts on the quest entries of the three challenges. */
  const withLiveData = useCallback(
    (quest: Quest): Quest => {
      if (!isChallenge(quest.id)) return quest
      const challenge = challenges.data?.[LIVE_QUESTS[quest.id]]
      const done = { 'hack-memes': votes, 'hack-coffee': cups, 'hack-kind': approvedCompliments }[quest.id]
      return {
        ...quest,
        title: challenge?.title ?? quest.title,
        instruction: challenge?.instruction ?? quest.instruction,
        status: challenge ? (challenge.paused ? 'paused' : 'live') : quest.status,
        completions: done,
        scans: (tags.data ?? []).filter((t) => t.quest === quest.id).reduce((sum, t) => sum + t.scans, 0),
        trend: quest.id === 'hack-coffee' && hours ? hours.slice(-12) : [],
      }
    },
    [challenges.data, tags.data, votes, cups, approvedCompliments, hours],
  )

  // Where the QR code on the live display points to
  const joinUrl = `${config.data?.public_url.replace(/\/$/, '') || window.location.origin}/rathaus`
  const offline = challenges.isError || compliments.isError || memes.isError

  return { moments, withLiveData, joinUrl, offline, refresh, approve, remove, change }
}
