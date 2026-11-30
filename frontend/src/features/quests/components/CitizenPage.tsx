import { useState } from 'react'
import { useGetChallenges } from '../../../api/generated/challenges/challenges'
import { POLL_MEDIUM_MS } from '../../../api/polling'
import { MECHANICS } from '../lib/quest'
import type { Mechanic, Quest } from '../lib/quest'
import { CHALLENGES, isChallenge } from '../../challenges/lib/challenges'
import { formatFull } from '../../../shared/lib/format'
import { Icon } from '../../../shared/ui/Icon'
import { kpis, quests } from '../mocks/dashboardData'
import { CitizenShell } from '../../../shared/ui/CitizenShell'
import { LiveFlow } from '../../challenges/components/LiveFlow'
import { DemoFlow } from './demo/DemoFlow'
import { DemoSwitcher } from './demo/DemoSwitcher'
import '../../../styles/citizen.css'

// What a person sees after scanning a sticker: one quest, one clear action, a friendly "done".
// The quest's building block is the template. Answers still stay in the browser (mockup).

// For the three challenges these blocks have a real flow, which takes the place of the mock one. The other
// blocks have none: a challenge switched to one of them in the desk shows its real flow and that mock flow.
const REPLACED_BY_LIVE_FLOW: Mechanic[] = ['checkin', 'text', 'meme']

type Props = {
  sticker: string
  quest: Quest
  place?: string // where the sticker hangs (from the tag)
  demo: boolean // show the switcher to try other blocks
}

export function CitizenPage({ sticker, quest: initialQuest, place, demo }: Props) {
  const [quest, setQuest] = useState(initialQuest)
  const [round, setRound] = useState(0) // remount flows when switching quests
  const block = MECHANICS[quest.mechanic]
  const isVote = quest.mechanic === 'meme' || quest.mechanic === 'ranking'
  // The three hackaTUM challenges are real: texts and live/paused come from the quest desk.
  const live = isChallenge(quest.id)
  const { data: challenges } = useGetChallenges({ query: { enabled: live, refetchInterval: POLL_MEDIUM_MS } })
  const challenge = isChallenge(quest.id) ? challenges?.[CHALLENGES[quest.id].slug] : undefined
  const preview = sticker.toUpperCase() === 'PREVIEW' // shows the unsaved text from the desk
  const title = (!preview && challenge?.title) || quest.title
  const instruction = (!preview && challenge?.instruction) || quest.instruction

  const switchTo = (id: string) => {
    const next = quests.find((q) => q.id === id)
    if (!next) return
    setQuest(next)
    setRound((r) => r + 1)
    window.history.replaceState(null, '', `/${sticker.toLowerCase()}?q=${id}`)
  }

  return (
    <CitizenShell place={place ?? (quest.place ? quest.place.name : 'Munich')}>
      <section key={`${quest.id}-${round}`} className="c-card">
        <span className="c-pill">
          <Icon name={block.icon} size={12} strokeWidth={2.6} /> {block.label}
        </span>
        <h1 className="c-title">{title || 'Your challenge'}</h1>
        {/* voting quests: the pictures come first, the explanation goes below */}
        {instruction && !isVote && <p className="c-lead">{instruction}</p>}

        {isChallenge(quest.id) &&
          (challenge?.paused ? (
            <p className="c-lead">This challenge is taking a break. Back soon!</p>
          ) : (
            <LiveFlow quest={quest.id} uploads={challenge?.visitor_uploads ?? false} />
          ))}
        {(!live || !REPLACED_BY_LIVE_FLOW.includes(quest.mechanic)) && <DemoFlow quest={quest} />}
        {instruction && isVote && <p className="c-lead c-lead--after">{instruction}</p>}
      </section>

      <footer className="c-foot">
        <span>
          {live ? (
            <>Part of the hackaTUM challenges. See them all on the big screen.</>
          ) : (
            <>
              Hey, you too? <strong>{formatFull(kpis.completionsToday)}</strong> quests done in Munich today
            </>
          )}
        </span>
      </footer>

      {demo && <DemoSwitcher current={quest.id} onSwitch={switchTo} />}
    </CitizenShell>
  )
}
