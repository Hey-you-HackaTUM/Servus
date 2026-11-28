import { useMemo, useState } from 'react'
import { useGetChallenges } from '../../api/generated/challenges/challenges'
import { LIVE_QUESTS, isChallenge } from '../../lib/challenges'
import { formatFull } from '../../lib/format'
import { Icon } from '../../lib/icons'
import type { MemeEntry, Quest } from '../../mocks/dashboardData'
import { IMAGE_SETS, MECHANICS, kpis, memeEntries, pollVotes, quests, relayInbox } from '../../mocks/dashboardData'
import { Done } from './Done'
import { LiveFlow } from './LiveFlows'
import { Picture } from './Picture'
import './citizen.css'

// What a person sees after scanning a sticker: one quest, one clear action, a friendly "done".
// The quest's building block is the template. Answers still stay in the browser (mockup).

const DEMO_QUESTS = ['stairway', 'valentin', 'servus-bench', 'eisbach', 'meme-week', 'beautiful-spot']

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
  const { data: challenges } = useGetChallenges({ query: { enabled: live, refetchInterval: 5000 } })
  const challenge = isChallenge(quest.id) ? challenges?.[LIVE_QUESTS[quest.id]] : undefined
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
    <div className="citizen">
      <main className="c-phone">
        <header className="c-top">
          <span className="c-say">Servus!</span>
          <span className="c-place">
            <Icon name="pin" size={13} /> {place ?? (quest.place ? quest.place.name : 'Munich')}
          </span>
        </header>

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
          {!live && quest.mechanic === 'checkin' && <CheckinFlow />}
          {!live && quest.mechanic === 'text' && (
            <TextFlow question={quest.config.question} shownOn="the city displays" />
          )}
          {quest.mechanic === 'relay' && <RelayFlow inbox={relayInbox[quest.id] ?? quest.config.starter} />}
          {quest.mechanic === 'poll' && (
            <PollFlow question={quest.config.question} options={quest.config.options} votes={pollVotes[quest.id]} />
          )}
          {!live && quest.mechanic === 'meme' && (
            <VoteFlow
              question="This or that?"
              theme={quest.config.question}
              pool={memeEntries}
              allowUpload
              shownOn="on the Marienplatz display on Friday"
            />
          )}
          {quest.mechanic === 'ranking' && (
            <VoteFlow
              question={quest.config.question || 'This or that?'}
              pool={IMAGE_SETS[quest.config.imageSet]?.items ?? []}
              showCaptions
            />
          )}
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
          <button type="button" className="c-report">
            <Icon name="report" size={12} /> Report
          </button>
        </footer>

        {demo && (
          <nav className="c-demo" aria-label="Demo: other quest types">
            <span>Demo · try another block</span>
            <div>
              {DEMO_QUESTS.map((id) => {
                const q = quests.find((x) => x.id === id)
                if (!q) return null
                return (
                  <button key={id} type="button" className={quest.id === id ? 'is-active' : ''} onClick={() => switchTo(id)}>
                    <Icon name={MECHANICS[q.mechanic].icon} size={12} strokeWidth={2.6} /> {MECHANICS[q.mechanic].label}
                  </button>
                )
              })}
            </div>
          </nav>
        )}
      </main>
    </div>
  )
}

/* ---------------- blocks ---------------- */

function CheckinFlow() {
  const [done, setDone] = useState(false)
  if (done) return <Done title="Hey, you too!" joyPoint>
      You just made Munich a little friendlier.
    </Done>
  return (
    <button type="button" className="c-btn" onClick={() => setDone(true)}>
      I did it!
    </button>
  )
}

function TextFlow({ question, shownOn }: { question: string; shownOn: string }) {
  const [text, setText] = useState('')
  const [done, setDone] = useState(false)
  if (done)
    return (
      <Done title="Thanks!" joyPoint>
        <p>A person checks it first. If it passes, it shows up on {shownOn}.</p>
      </Done>
    )
  return (
    <div className="c-form">
      {question && <h2 className="c-question">{question}</h2>}
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={160} rows={3} placeholder="Your answer…" />
      <div className="c-chips">
        <span>No names, please</span>
        <span>{160 - text.length} characters left</span>
      </div>
      <button type="button" className="c-btn" disabled={text.trim().length < 3} onClick={() => setDone(true)}>
        Send <Icon name="send" size={16} />
      </button>
    </div>
  )
}

function RelayFlow({ inbox }: { inbox: string }) {
  const [step, setStep] = useState<'read' | 'write' | 'done'>('read')
  const [text, setText] = useState('')

  if (step === 'done')
    return (
      <Done title="Passed on!" joyPoint>
        <p>The next person who scans here gets your message.</p>
      </Done>
    )

  return (
    <div className="c-form">
      <figure className="c-note">
        <span className="c-note-label">The last person here left you this</span>
        <blockquote>“{inbox || 'Servus! You are the first one here. Leave a note for the next person.'}”</blockquote>
      </figure>
      {step === 'read' ? (
        <button type="button" className="c-btn" onClick={() => setStep('write')}>
          Leave one for the next person
        </button>
      ) : (
        <>
          <textarea
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={140}
            rows={3}
            placeholder="Something nice for a stranger…"
          />
          <button type="button" className="c-btn" disabled={text.trim().length < 3} onClick={() => setStep('done')}>
            Pass it on <Icon name="relay" size={16} />
          </button>
        </>
      )}
    </div>
  )
}

function PollFlow({ question, options, votes }: { question: string; options: string[]; votes?: number[] }) {
  const [choice, setChoice] = useState<number | null>(null)
  const base = options.map((_, i) => votes?.[i] ?? 0)
  const counts = base.map((v, i) => v + (choice === i ? 1 : 0))
  const total = Math.max(counts.reduce((a, b) => a + b, 0), 1)

  return (
    <div className="c-form">
      {question && <h2 className="c-question">{question}</h2>}
      {choice === null ? (
        <div className="c-options">
          {options.map((o, i) => (
            <button key={i} type="button" className="c-option" onClick={() => setChoice(i)}>
              <span>{String.fromCharCode(65 + i)}</span>
              {o || `Answer ${String.fromCharCode(65 + i)}`}
            </button>
          ))}
        </div>
      ) : (
        <>
          <ul className="c-results">
            {options.map((o, i) => (
              <li key={i} className={choice === i ? 'is-mine' : ''}>
                <div className="c-results-row">
                  <span>{o || `Answer ${String.fromCharCode(65 + i)}`}</span>
                  <strong>{Math.round((counts[i] / total) * 100)} %</strong>
                </div>
                <div className="c-bar">
                  <i style={{ width: `${(counts[i] / total) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="c-small">
            {formatFull(total)} votes · live on the city displays
          </p>
          <span className="c-points">+1 Joy Point for Munich</span>
        </>
      )}
    </div>
  )
}

/* ---------------- this-or-that voting: meme battle (with uploads) and photo ranking ---------------- */

const K = 32
function expected(a: number, b: number) {
  return 1 / (1 + 10 ** ((b - a) / 400))
}

function TopThree({ entries, showCaptions }: { entries: MemeEntry[]; showCaptions?: boolean }) {
  const top = [...entries].sort((a, b) => b.rating - a.rating).slice(0, 3)
  return (
    <div className="c-top3">
      <span className="c-note-label">This week so far</span>
      {top.map((e, i) => (
        <div key={e.id} className="c-rank">
          <span className="c-rank-no">{i + 1}</span>
          <Picture entry={e} small showCaption={showCaptions} />
        </div>
      ))}
    </div>
  )
}

type VoteProps = { question: string; theme?: string; pool: MemeEntry[]; allowUpload?: boolean; showCaptions?: boolean; shownOn?: string }

function VoteFlow({ question, theme, pool, allowUpload, showCaptions, shownOn = 'on the big screen' }: VoteProps) {
  const [entries, setEntries] = useState<MemeEntry[]>(pool)
  const [shown, setShown] = useState<string[]>([]) // every picture only once per person
  const [voted, setVoted] = useState(0)
  const [view, setView] = useState<'vote' | 'upload' | 'sent' | 'top'>('vote')
  const [upload, setUpload] = useState<{ src: string; caption: string } | null>(null)

  // Least-seen pictures first, so new uploads get votes quickly.
  const pair = useMemo(() => {
    const fresh = [...entries].filter((e) => !shown.includes(e.id)).sort((a, b) => a.seen - b.seen || b.rating - a.rating)
    return fresh.length >= 2 ? ([fresh[0], fresh[1]] as const) : null
  }, [entries, shown])

  const vote = (winner: MemeEntry, loser: MemeEntry) => {
    const ew = expected(winner.rating, loser.rating)
    setEntries((all) =>
      all.map((e) =>
        e.id === winner.id
          ? { ...e, rating: e.rating + K * (1 - ew), seen: e.seen + 1 }
          : e.id === loser.id
            ? { ...e, rating: e.rating - K * (1 - ew), seen: e.seen + 1 }
            : e,
      ),
    )
    setShown((ids) => [...ids, winner.id, loser.id])
    setVoted((v) => v + 1)
  }
  const skip = () => pair && setShown((ids) => [...ids, pair[0].id, pair[1].id])

  if (view === 'upload') {
    return (
      <div className="c-form">
        <h2 className="c-question">Your meme{theme ? `: ${theme}` : ''}</h2>
        <label className={`c-drop ${upload ? 'has-image' : ''}`}>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) setUpload({ src: URL.createObjectURL(file), caption: upload?.caption ?? '' })
            }}
          />
          {upload ? (
            <img src={upload.src} alt="Your meme" />
          ) : (
            <>
              <Icon name="meme" size={34} strokeWidth={2} />
              <strong>Tap to choose a picture</strong>
              <span>Photo or screenshot from your phone</span>
            </>
          )}
        </label>
        <input
          value={upload?.caption ?? ''}
          onChange={(e) => setUpload((u) => (u ? { ...u, caption: e.target.value } : u))}
          maxLength={60}
          placeholder="Add a line (optional)"
          disabled={!upload}
        />
        <div className="c-chips">
          <span>Checked before it shows up</span>
          <span>No faces or names, please</span>
        </div>
        <button type="button" className="c-btn" disabled={!upload} onClick={() => setView('sent')}>
          Send <Icon name="send" size={16} />
        </button>
        <button type="button" className="c-link" onClick={() => setView('vote')}>
          Back to voting
        </button>
      </div>
    )
  }

  if (view === 'sent') {
    return (
      <Done title="Thanks!" joyPoint>
        <p>A person checks it first. If it passes, your meme joins the battle. The favourite runs {shownOn}.</p>
        <button type="button" className="c-btn c-btn--ghost" onClick={() => setView('vote')}>
          Back to voting
        </button>
      </Done>
    )
  }

  if (view === 'top') {
    return (
      <div className="c-form">
        <TopThree entries={entries} showCaptions={showCaptions} />
        <button type="button" className="c-link" onClick={() => setView('vote')}>
          Back to voting
        </button>
      </div>
    )
  }

  return (
    <div className="c-form">
      <div className="c-step">
        <h2 className="c-question">{question}</h2>
        {voted > 0 && <span className="c-points c-points--small">{voted} voted · thanks!</span>}
      </div>

      {pair ? (
        <>
          <p className="c-small">Tap the one you like more. Stop whenever you like.</p>
          <div className="c-versus">
            <button type="button" onClick={() => vote(pair[0], pair[1])} aria-label={`Vote for: ${pair[0].alt || pair[0].caption}`}>
              <Picture entry={pair[0]} showCaption={showCaptions} />
            </button>
            <span className="c-or">or</span>
            <button type="button" onClick={() => vote(pair[1], pair[0])} aria-label={`Vote for: ${pair[1].alt || pair[1].caption}`}>
              <Picture entry={pair[1]} showCaption={showCaptions} />
            </button>
          </div>
          <div className="c-links">
            <button type="button" className="c-link" onClick={skip}>
              Skip this pair
            </button>
            <button type="button" className="c-link" onClick={() => setView('top')}>
              Top 3 so far
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="c-small">You have seen every picture for now. Here is the current top 3:</p>
          <TopThree entries={entries} showCaptions={showCaptions} />
        </>
      )}

      {allowUpload && (
        <>
          <div className="c-divider">
            <span>Got a meme?</span>
          </div>
          <button type="button" className="c-btn c-btn--ghost" onClick={() => setView('upload')}>
            <Icon name="meme" size={18} /> Upload your meme
          </button>
        </>
      )}
    </div>
  )
}
