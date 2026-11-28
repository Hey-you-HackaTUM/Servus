import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Display } from '../components/dashboard/Display'
import { MomentsFeed } from '../components/dashboard/MomentsFeed'
import { DeskControls, Sheet, TopBar } from '../components/dashboard/Overlay'
import type { Mode } from '../components/dashboard/Overlay'
import { QuestEditor } from '../components/dashboard/QuestEditor'
import { QuestMap } from '../components/dashboard/QuestMap'
import type { MapFocus, PlaceDraft, Ripple } from '../components/dashboard/QuestMap'
import { QuestPanel } from '../components/dashboard/QuestPanel'
import { ReviewQueue } from '../components/dashboard/ReviewQueue'
import { ChallengeStatus } from '../components/dashboard/ChallengeStatus'
import { MemeManager } from '../components/dashboard/MemeManager'
import { useChallenges } from '../hooks/useChallenges'
import { isChallenge } from '../lib/challenges'
import { Icon } from '../lib/icons'
import { reverseAddress } from '../lib/geocode'
import { openCitizenView } from '../lib/preview'
import { useOpenData } from '../lib/useOpenData'
import type { Category, LatLng, Moment, Quest, QuestStatus } from '../mocks/dashboardData'
import {
  STAIRWAY,
  defaultConfig,
  districtCompletions,
  kpis as initialKpis,
  quests as initialQuests,
  stickerSpots,
} from '../mocks/dashboardData'
import './dashboard.css'

// Mockup: a simulation makes the mock numbers move like live data.
// Review, memes, stickers and the three hackaTUM challenges are real (see useChallenges).
const TICK_MS = 2400
const RIPPLE_MS = 1900
const BUBBLE_MS = 6000

function pickWeighted<T extends { scans: number }>(items: T[]) {
  const total = items.reduce((sum, i) => sum + i.scans, 0)
  let r = Math.random() * total
  for (const item of items) {
    r -= item.scans
    if (r <= 0) return item
  }
  return items[items.length - 1]
}

function distance(a: LatLng, b: LatLng) {
  return Math.hypot((a[0] - b[0]) * 111_000, (a[1] - b[1]) * 74_000)
}

/** The fields a person edits. Live numbers keep changing underneath and are not part of "dirty". */
function editable(q: Quest) {
  const { title, instruction, category, place, radius, schedule, goal, mechanic, config } = q
  return JSON.stringify({ title, instruction, category, place, radius, schedule, goal, mechanic, config })
}

function blankQuest(place: PlaceDraft | null): Quest {
  return {
    id: `q-${Date.now()}`,
    title: '',
    instruction: '',
    category: 'talk',
    status: 'draft',
    place,
    radius: 120,
    schedule: 'always',
    goal: null,
    mechanic: 'checkin',
    config: defaultConfig('checkin'),
    scans: 0,
    completions: 0,
    trend: [],
  }
}

export function DashboardPage() {
  const openData = useOpenData()
  const [mode, setMode] = useState<Mode>('desk')

  // Live data (simulated)
  const challenges = useChallenges()
  const [storedQuests, setQuests] = useState<Quest[]>(initialQuests)
  const quests = useMemo(() => storedQuests.map(challenges.withLiveData), [storedQuests, challenges.withLiveData])
  const [spots, setSpots] = useState(stickerSpots)
  const [kpi, setKpi] = useState(initialKpis)
  const [stairway, setStairway] = useState(STAIRWAY.current)
  const { moments, refresh } = challenges
  const [ripples, setRipples] = useState<Ripple[]>([])
  const [bubbles, setBubbles] = useState<Moment[]>([])
  const [now, setNow] = useState(() => Date.now())

  // Desk state
  const [draft, setDraft] = useState<Quest | null>(null)
  const [original, setOriginal] = useState<Quest | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [picking, setPicking] = useState(false)
  const [layers, setLayers] = useState({ ratschbankerl: false, fountains: false })
  const [zones, setZones] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [focus, setFocus] = useState<MapFocus | null>(null)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [memesOpen, setMemesOpen] = useState(false)
  const [reviewTab, setReviewTab] = useState<'review' | 'shared'>('review')
  const [toast, setToast] = useState<string | null>(null)

  const questsRef = useRef(quests)
  const momentsRef = useRef(moments)
  useEffect(() => {
    questsRef.current = quests
    momentsRef.current = moments
  }, [quests, moments])
  const rippleId = useRef(0)

  const showBubble = useCallback((moment: Moment) => {
    setBubbles((b) => [...b.filter((x) => x.id !== moment.id), moment])
    setTimeout(() => setBubbles((b) => b.filter((x) => x.id !== moment.id)), BUBBLE_MS)
  }, [])

  const addRipple = useCallback((position: LatLng, category: Category | null) => {
    const id = ++rippleId.current
    setRipples((r) => [...r, { id, position, category }])
    setTimeout(() => setRipples((r) => r.filter((x) => x.id !== id)), RIPPLE_MS)
  }, [])

  // Live simulation
  useEffect(() => {
    const timer = setInterval(() => {
      const t = Date.now()
      setNow(t)

      const spot = pickWeighted(stickerSpots)
      const quest = questsRef.current.find((q) => q.id === spot.questId && q.status === 'live')
      const completed = quest !== undefined && Math.random() < 0.7

      setSpots((all) =>
        all.map((s) => (s.id === spot.id ? { ...s, scans: s.scans + 1, completions: s.completions + (completed ? 1 : 0) } : s)),
      )
      setKpi((k) => ({
        ...k,
        scansToday: k.scansToday + 1,
        completionsToday: k.completionsToday + (completed ? 1 : 0),
        joyTotal: k.joyTotal + (completed ? 1 : 0),
      }))
      if (completed && quest) {
        setQuests((all) =>
          all.map((q) =>
            q.id === quest.id
              ? {
                  ...q,
                  scans: q.scans + 1,
                  completions: q.completions + 1,
                  trend: q.trend.length ? [...q.trend.slice(0, -1), q.trend[q.trend.length - 1] + 1] : q.trend,
                }
              : q,
          ),
        )
        if (quest.id === 'stairway') setStairway((m) => m + 1)
        addRipple(spot.position, quest.category)
      }
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [addRipple])

  // A moment pops up on the display now and then.
  useEffect(() => {
    if (mode !== 'display') return
    const pop = () => {
      const approved = momentsRef.current.filter((m) => m.status === 'approved')
      if (approved.length) showBubble(approved[Math.floor(Math.random() * approved.length)])
    }
    const first = setTimeout(pop, 1500)
    const timer = setInterval(pop, 9000)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMode('desk')
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [mode, showBubble])

  const review = useMemo(() => moments.filter((m) => m.status === 'pending').sort((a, b) => b.createdAt - a.createdAt), [moments])
  const shared = useMemo(() => moments.filter((m) => m.status === 'approved').sort((a, b) => b.createdAt - a.createdAt), [moments])

  // ----- Desk: create, edit, pause -----
  const flash = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(null), 3500)
  }
  const focusOn = (position: LatLng) => setFocus({ position, key: Date.now() })

  // ----- Real data: review, and texts / live state of the challenges -----
  const report = (request: Promise<unknown>, success?: string) =>
    request
      .then(() => success && flash(success))
      .catch(() => flash('That didn’t work. Please try again.'))
      .finally(refresh)
  const approve = (id: string, text?: string) => {
    const moment = moments.find((m) => m.id === id)
    if (moment) report(challenges.approve(id, text ?? moment.text))
  }
  const reject = (id: string) => report(challenges.remove(id))
  const openMemes = () => {
    setReviewOpen(false)
    setMemesOpen(true)
  }
  const openReview = () => {
    setMemesOpen(false)
    setReviewOpen(true)
  }

  const nameFor = (position: LatLng) => {
    const candidates = [
      ...openData.ratschbankerl.map((p) => ({ name: `Ratschbankerl ${p.name}`, position: [p.lat, p.lng] as LatLng })),
      ...stickerSpots.map((s) => ({ name: s.name, position: s.position })),
      // generic fountain names ("Trinkwasserspender") don't help as a place name
      ...openData.fountains
        .filter((p) => !/^trink(wasser|brunnen)/i.test(p.name))
        .map((p) => ({ name: p.name, position: [p.lat, p.lng] as LatLng })),
    ]
    const nearest = candidates.sort((a, b) => distance(a.position, position) - distance(b.position, position))[0]
    return nearest && distance(nearest.position, position) < 400 ? `Near ${nearest.name}` : 'Pinned place'
  }

  const editQuest = (id: string) => {
    const quest = quests.find((q) => q.id === id)
    if (!quest) return
    setDraft({ ...quest })
    setOriginal(quest)
    setIsNew(false)
    setPicking(false)
    setReviewOpen(false)
    setZones(false)
    if (quest.place) focusOn(quest.place.position)
  }

  const newQuest = (place: PlaceDraft | null = null) => {
    setDraft(blankQuest(place))
    setOriginal(null)
    setIsNew(true)
    setPicking(place === null)
    setReviewOpen(false)
    setZones(false)
    if (place) focusOn(place.position)
  }

  const patch = (changes: Partial<Quest>) => setDraft((d) => (d ? { ...d, ...changes } : d))

  // Look up a real address for a place (keeps track of where the stickers are).
  const addAddress = (p: PlaceDraft) => {
    if (p.address) return
    reverseAddress(p.position).then((hit) => {
      if (!hit) return
      setDraft((d) => {
        const same = d?.place && d.place.position[0] === p.position[0] && d.place.position[1] === p.position[1]
        if (!d || !d.place || !same) return d
        const name = d.place.name === 'Pinned place' ? hit.label : d.place.name
        return { ...d, place: { ...d.place, name, address: hit.address } }
      })
    })
  }

  const place = (p: PlaceDraft) => {
    if (!draft) {
      newQuest(p)
      addAddress(p)
      return
    }
    patch({ place: p })
    setPicking(false)
    focusOn(p.position)
    addAddress(p)
  }

  // "Anywhere" keeps the last place in mind, so switching back and forth loses nothing.
  const lastPlace = useRef<{ id: string; place: PlaceDraft; radius: number } | null>(null)
  const setAnywhere = () => {
    if (draft?.place) lastPlace.current = { id: draft.id, place: draft.place, radius: draft.radius }
    patch({ place: null, radius: 0 })
    setPicking(false)
  }
  const setAtPlace = () => {
    const last = lastPlace.current
    if (draft && !draft.place && last && last.id === draft.id) {
      patch({ place: last.place, radius: last.radius })
      focusOn(last.place.position)
      return
    }
    if (!draft?.place) setPicking(true)
  }

  const placeAt = (position: LatLng) => {
    const p = { name: nameFor(position), position }
    patch({ place: p })
    addAddress(p)
  }

  // A click on a quest pin: while placing, it means "here"; with unsaved work open, it must not throw it away.
  const selectOnMap = (id: string) => {
    if (draft && picking) {
      const target = quests.find((q) => q.id === id)
      if (target?.place) placeAt(target.place.position)
      setPicking(false)
      return
    }
    const unsaved = draft && draft.id !== id && (dirty || (isNew && (draft.title || draft.instruction || draft.place)))
    if (unsaved) {
      flash('Save or discard this quest first.')
      return
    }
    editQuest(id)
  }

  const save = (status?: QuestStatus) => {
    if (!draft) return
    const latest = quests.find((q) => q.id === draft.id)
    const saved: Quest = { ...(latest ?? draft), ...JSON.parse(editable(draft)), status: status ?? draft.status }
    setQuests((all) => (isNew ? [saved, ...all] : all.map((q) => (q.id === saved.id ? saved : q))))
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
    setDraft(null)
    setPicking(false)
    setHoveredId(saved.id)
    setTimeout(() => setHoveredId((h) => (h === saved.id ? null : h)), 1800)
    if (!isChallenge(saved.id)) {
      flash(isNew && saved.status === 'live' ? 'Quest is live. 20 stickers are ready to print.' : isNew ? 'Saved as draft.' : 'Changes saved.')
    }
  }

  const toggleStatus = (id: string) => {
    const quest = quests.find((q) => q.id === id)
    if (!quest || quest.status === 'draft') return
    const status: QuestStatus = quest.status === 'live' ? 'paused' : 'live'
    setQuests((all) => all.map((q) => (q.id === id ? { ...q, status } : q)))
    if (draft?.id === id) {
      setDraft((d) => (d ? { ...d, status } : d))
      setOriginal((o) => (o ? { ...o, status } : o))
    }
    const message = status === 'paused' ? 'Paused. Stickers now show “back soon”.' : 'Live again.'
    if (isChallenge(id)) report(challenges.change(id, { paused: status !== 'live' }), message)
    else flash(message)
  }

  const dirty = draft !== null && original !== null && editable(draft) !== editable(original)
  const mapQuests = draft
    ? isNew
      ? draft.place
        ? [...quests, draft]
        : quests
      : quests.map((q) => (q.id === draft.id ? draft : q))
    : quests

  if (mode === 'display') {
    return (
      <Display
        map={
          <QuestMap
            mode="display"
            quests={quests}
            spots={spots}
            openData={openData}
            showOpenData={{ ratschbankerl: false, fountains: false }}
            zones
            districtValues={districtCompletions}
            editingId={null}
            hoveredId={null}
            ripples={ripples}
            bubbles={bubbles}
            focus={null}
            focusOffsetX={0}
            picking={false}
            onQuestHover={() => {}}
            onQuestSelect={() => {}}
            onPlace={() => {}}
            onPick={() => {}}
            onDrag={() => {}}
          />
        }
        total={kpi.joyTotal}
        today={kpi.completionsToday}
        scans={kpi.scansToday}
        stairway={stairway}
        moments={shared.filter((m) => !m.image)}
        joinUrl={challenges.joinUrl}
        onExit={() => setMode('desk')}
      />
    )
  }

  return (
    <div className="desk">
      <TopBar
        reviewCount={review.length}
        reviewOpen={reviewOpen}
        onReview={() => (reviewOpen ? setReviewOpen(false) : openReview())}
        memesOpen={memesOpen}
        onMemes={() => (memesOpen ? setMemesOpen(false) : openMemes())}
        onDisplay={() => setMode('display')}
      />

      <aside className="panel">
        {draft ? (
          <QuestEditor
            draft={draft}
            isNew={isNew}
            dirty={dirty}
            picking={picking}
            onChange={patch}
            onStartPick={() => setPicking(true)}
            onAtPlace={setAtPlace}
            onAnywhere={setAnywhere}
            onBack={() => {
              setDraft(null)
              setPicking(false)
            }}
            onSave={save}
            onToggleStatus={() => toggleStatus(draft.id)}
            onPreview={() => openCitizenView(draft)}
            onSetPlace={place}
            status={
              isChallenge(draft.id) ? (
                <ChallengeStatus
                  questId={draft.id}
                  done={quests.find((q) => q.id === draft.id)?.completions ?? 0}
                  scans={quests.find((q) => q.id === draft.id)?.scans ?? 0}
                  onMemes={openMemes}
                  onReview={openReview}
                />
              ) : undefined
            }
          />
        ) : (
          <QuestPanel
            quests={quests}
            hoveredId={hoveredId}
            onHover={setHoveredId}
            onEdit={editQuest}
            onToggle={toggleStatus}
            onNew={() => newQuest()}
          />
        )}
      </aside>

      <main className={`mapzone ${reviewOpen || memesOpen ? 'has-sheet' : ''}`}>
        <QuestMap
          mode="desk"
          quests={mapQuests}
          spots={spots}
          openData={openData}
          showOpenData={{ ratschbankerl: layers.ratschbankerl || picking, fountains: layers.fountains }}
          zones={zones}
          districtValues={districtCompletions}
          editingId={draft?.id ?? null}
          hoveredId={hoveredId}
          ripples={ripples}
          bubbles={bubbles}
          focus={focus}
          focusOffsetX={0}
          picking={picking}
          onQuestHover={setHoveredId}
          onQuestSelect={selectOnMap}
          onPlace={place}
          onPick={(position) => {
            placeAt(position)
            setPicking(false)
          }}
          onDrag={placeAt}
        />
        <DeskControls
          zones={zones}
          onZones={() => setZones((z) => !z)}
          layers={layers}
          onToggleLayer={(layer) => setLayers((l) => ({ ...l, [layer]: !l[layer] }))}
          openData={openData}
          picking={picking}
        />

        {reviewOpen && (
          <Sheet
            title="Review"
            onClose={() => setReviewOpen(false)}
            tabs={
              <div className="tabs" role="tablist">
                <button type="button" role="tab" aria-selected={reviewTab === 'review'} className={reviewTab === 'review' ? 'is-active' : ''} onClick={() => setReviewTab('review')}>
                  Needs you <span>{review.length}</span>
                </button>
                <button type="button" role="tab" aria-selected={reviewTab === 'shared'} className={reviewTab === 'shared' ? 'is-active' : ''} onClick={() => setReviewTab('shared')}>
                  On displays <span>{shared.length}</span>
                </button>
              </div>
            }
          >
            {reviewTab === 'review' ? (
              <ReviewQueue items={review} now={now} onApprove={approve} onReject={reject} />
            ) : (
              <MomentsFeed items={shared} now={now} onRemove={reject} />
            )}
          </Sheet>
        )}

        {memesOpen && (
          <Sheet title="Memes" onClose={() => setMemesOpen(false)}>
            <MemeManager />
          </Sheet>
        )}

        {challenges.offline && (
          <div className="toast" role="alert">
            <Icon name="alert" size={16} /> Backend unreachable
          </div>
        )}

        {toast && (
          <div className="toast" role="status">
            <Icon name="check" size={16} /> {toast}
          </div>
        )}
      </main>
    </div>
  )
}
