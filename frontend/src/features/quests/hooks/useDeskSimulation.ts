import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Ripple } from '../components/QuestMap'
import type { LatLng } from '../../../shared/lib/geo'
import type { Moment, Quest } from '../lib/quest'
import { completeQuest, countScan, pickWeighted, scanAtSpot } from '../lib/simulation'
import { STAIRWAY, kpis as initialKpis, quests as initialQuests, stickerSpots } from '../mocks/dashboardData'
import { useLater } from '../../../shared/hooks/useLater'

// Mockup: a simulation makes the mock numbers move like live data.
// Review, memes, stickers and the three hackaTUM challenges are real (see useChallenges).
const TICK_MS = 2400
const RIPPLE_MS = 1900
const BUBBLE_MS = 6000
const COMPLETION_CHANCE = 0.7 // share of scans at a live quest that end in a completed quest
const FIRST_MOMENT_MS = 1500 // on the display, the first moment pops up quickly
const MOMENT_EVERY_MS = 9000

type Args = {
  withLiveData: (quest: Quest) => Quest // puts the real numbers of the three challenges on their quests
  moments: Moment[] // what can pop up on the display
  showMoments: boolean // only the live display shows them
}

export type DeskSimulation = ReturnType<typeof useDeskSimulation>

/** The desk's stored quests and its made-up live data: one sticker scan every 2.4 s, ripples and moments on the map. */
export function useDeskSimulation({ withLiveData, moments, showMoments }: Args) {
  const later = useLater()
  const [storedQuests, setQuests] = useState<Quest[]>(initialQuests)
  const quests = useMemo(() => storedQuests.map(withLiveData), [storedQuests, withLiveData])
  const [spots, setSpots] = useState(stickerSpots)
  const [kpi, setKpi] = useState(initialKpis)
  const [stairway, setStairway] = useState(STAIRWAY.current)
  const [ripples, setRipples] = useState<Ripple[]>([])
  const [bubbles, setBubbles] = useState<Moment[]>([])
  const [now, setNow] = useState(() => Date.now())

  const questsRef = useRef(quests)
  const momentsRef = useRef(moments)
  useEffect(() => {
    questsRef.current = quests
    momentsRef.current = moments
  }, [quests, moments])
  const rippleId = useRef(0)

  const showBubble = useCallback(
    (moment: Moment) => {
      setBubbles((b) => [...b.filter((x) => x.id !== moment.id), moment])
      later(() => setBubbles((b) => b.filter((x) => x.id !== moment.id)), BUBBLE_MS)
    },
    [later],
  )

  const addRipple = useCallback(
    (position: LatLng) => {
      const id = ++rippleId.current
      setRipples((r) => [...r, { id, position }])
      later(() => setRipples((r) => r.filter((x) => x.id !== id)), RIPPLE_MS)
    },
    [later],
  )

  // One scan per tick, at a sticker picked by how busy it is.
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())

      const spot = pickWeighted(stickerSpots, Math.random())
      const quest = questsRef.current.find((q) => q.id === spot.questId && q.status === 'live')
      const completed = quest !== undefined && Math.random() < COMPLETION_CHANCE

      setSpots((all) => scanAtSpot(all, spot.id, completed))
      setKpi((k) => countScan(k, completed))
      if (completed && quest) {
        setQuests((all) => completeQuest(all, quest.id))
        if (quest.id === 'stairway') setStairway((m) => m + 1)
        addRipple(spot.position)
      }
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [addRipple])

  // A moment pops up on the display now and then.
  useEffect(() => {
    if (!showMoments) return
    const pop = () => {
      const approved = momentsRef.current
      if (approved.length) showBubble(approved[Math.floor(Math.random() * approved.length)])
    }
    const first = setTimeout(pop, FIRST_MOMENT_MS)
    const timer = setInterval(pop, MOMENT_EVERY_MS)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [showMoments, showBubble])

  return { quests, setQuests, spots, kpi, stairway, ripples, bubbles, now }
}
