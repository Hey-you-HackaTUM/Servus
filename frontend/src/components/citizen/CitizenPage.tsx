import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { formatFull } from '../../lib/format'
import { Icon } from '../../lib/icons'
import { CUP_LITRES, coffeeHistory, eventHoursNow } from '../../mocks/hackatumData'
import type { MemeEntry, Quest } from '../../mocks/dashboardData'
import { IMAGE_SETS, MECHANICS, kpis, memeEntries, pollVotes, quests, relayInbox } from '../../mocks/dashboardData'
import { MemeArt } from './MemeArt'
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
  const atEvent = quest.id.startsWith('hack-') // the hackaTUM challenges end up on the big screen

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
          <h1 className="c-title">{quest.title || 'Your quest'}</h1>
          {/* voting quests: the pictures come first, the explanation goes below */}
          {quest.instruction && !isVote && <p className="c-lead">{quest.instruction}</p>}

          {quest.id === 'hack-coffee' ? <CoffeeFlow /> : quest.mechanic === 'checkin' && <CheckinFlow />}
          {quest.mechanic === 'text' && (
            <TextFlow
              question={quest.config.question}
              placeholder={atEvent ? 'Something nice…' : undefined}
              shownOn={atEvent ? 'the big screen at hackaTUM' : 'the city displays'}
            />
          )}
          {quest.mechanic === 'relay' && <RelayFlow inbox={relayInbox[quest.id] ?? quest.config.starter} />}
          {quest.mechanic === 'poll' && (
            <PollFlow question={quest.config.question} options={quest.config.options} votes={pollVotes[quest.id]} />
          )}
          {quest.mechanic === 'meme' && (
            <VoteFlow
              question="This or that?"
              theme={quest.config.question}
              pool={atEvent ? memeEntries.filter((e) => e.id.startsWith('m-hack-')) : memeEntries}
              allowUpload
              shownOn={atEvent ? 'on the big screen at hackaTUM' : 'on the Marienplatz display on Friday'}
            />
          )}
          {quest.mechanic === 'ranking' && (
            <VoteFlow
              question={quest.config.question || 'This or that?'}
              pool={IMAGE_SETS[quest.config.imageSet]?.items ?? []}
              showCaptions
            />
          )}
          {quest.instruction && isVote && <p className="c-lead c-lead--after">{quest.instruction}</p>}
        </section>

        <footer className="c-foot">
          <span>
            {atEvent ? (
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

/* ---------------- shared pieces ---------------- */

function Done({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="c-done">
      <span className="c-done-mark">
        <Icon name="check" size={26} strokeWidth={3} />
      </span>
      <h2>{title}</h2>
      {children}
      <span className="c-points">+1 Joy Point for Munich</span>
    </div>
  )
}

/* ---------------- blocks ---------------- */

function CheckinFlow() {
  const [done, setDone] = useState(false)
  if (done) return <Done title="Hey, you too!">You just made Munich a little friendlier.</Done>
  return (
    <button type="button" className="c-btn" onClick={() => setDone(true)}>
      I did it!
    </button>
  )
}

function CoffeeFlow() {
  // the count so far (from the event screen's history until the backend counts for real)
  const [count] = useState(() => coffeeHistory(eventHoursNow()).reduce((s, v) => s + v, 0))
  const [done, setDone] = useState(false)
  if (done)
    return (
      <Done title={`Coffee #${formatFull(count + 1)}`}>
        <p>That makes {formatFull((count + 1) * CUP_LITRES)} Maß of coffee at hackaTUM. Have a glass of water too.</p>
      </Done>
    )
  return (
    <div className="c-form">
      <p className="c-small">
        <strong>{formatFull(count)}</strong> coffees counted so far
      </p>
      <button type="button" className="c-btn" onClick={() => setDone(true)}>
        <Icon name="coffee" size={18} /> Count my coffee
      </button>
    </div>
  )
}

function TextFlow({ question, placeholder, shownOn }: { question: string; placeholder?: string; shownOn: string }) {
  const [text, setText] = useState('')
  const [done, setDone] = useState(false)
  if (done)
    return (
      <Done title="Thanks!">
        <p>A person gives it a quick look, then it shows up on {shownOn}.</p>
      </Done>
    )
  return (
    <div className="c-form">
      {question && <h2 className="c-question">{question}</h2>}
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={160} rows={3} placeholder={placeholder ?? 'Your answer…'} />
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
      <Done title="Passed on!">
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

/** A picture shown whole (never cropped): memes keep their text at the top and bottom. */
function Picture({ entry, small, showCaption }: { entry: MemeEntry; small?: boolean; showCaption?: boolean }) {
  // big cards: memes carry their text inside the image; small cards (top 3) always get a line of text
  const caption = small ? entry.caption || entry.alt || '' : entry.caption && (showCaption || !entry.src) ? entry.caption : ''
  return (
    <figure className={`c-meme ${small ? 'c-meme--small' : ''}`}>
      <div className="c-meme-img">
        {entry.src ? <img src={entry.src} alt={entry.alt || entry.caption || 'Meme'} loading="lazy" /> : <MemeArt template={entry.art ?? 'brezn'} />}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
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
          <span>Checked before it joins</span>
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
      <Done title="Thanks!">
        <p>After a quick check your meme joins the battle. The favourite runs {shownOn}.</p>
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
