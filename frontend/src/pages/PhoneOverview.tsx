import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { useGetCoffee, useGetCompliments, useGetMemeBoard } from '../api/generated/challenges/challenges'
import { BUBBLE_PATHS, HEART } from '../components/screen/bubbleShapes'
import { StackFigure } from '../components/screen/CoffeeCounter'
import { formatFull } from '../lib/format'
import { duelRecord, memeScore, rankMemes } from '../lib/memeScore'
import type { Scene } from '../lib/overview'
import { BATHTUB_LITRES, CUP_LITRES, MINUTES_PER_CUP, cupStack } from '../mocks/hackatumData'
import './phone.css'

// /screen on a phone: the same live data as the big screen, as a page you can scroll.

const TABS: { scene: Scene; label: string; join: string; path: string }[] = [
  { scene: 'memes', label: 'Memes', join: 'Vote or upload a meme', path: '/meme' },
  { scene: 'coffee', label: 'Coffee', join: 'Count a coffee', path: '/coffee' },
  { scene: 'kind', label: 'Compliments', join: 'Write a compliment', path: '/compliment' },
]

const live = { query: { refetchInterval: 3000 } }

export function PhoneOverview() {
  const [params] = useState(() => new URLSearchParams(window.location.search))
  const [scene, setScene] = useState<Scene>(() => TABS.find((t) => t.scene === params.get('scene'))?.scene ?? 'memes')
  const tab = TABS.find((t) => t.scene === scene)!
  // came here right after sending something that is reviewed first
  const waiting = params.get('sent') === '1' && params.get('scene') === scene

  return (
    <div className="po">
      <header>
        <span className="po-say">Servus!</span>
        <strong>hackaTUM 2026</strong>
      </header>
      <nav aria-label="Challenges">
        {TABS.map((t) => (
          <button key={t.scene} type="button" className={t.scene === scene ? 'is-active' : ''} aria-pressed={t.scene === scene} onClick={() => setScene(t.scene)}>
            {t.label}
          </button>
        ))}
      </nav>
      <main>
        {waiting && <p className="po-note">Got yours! If it passes the check, it shows up here.</p>}
        {scene === 'memes' && <Memes />}
        {scene === 'coffee' && <Coffee />}
        {scene === 'kind' && <Compliments />}
        <a className="po-join" href={tab.path}>
          {tab.join}
        </a>
      </main>
    </div>
  )
}

function Waiting({ failed }: { failed: boolean }) {
  return <p>{failed ? 'No connection. We keep trying.' : 'Loading…'}</p>
}

/** Same idea as the big screen: the top 3 on a podium, the rest chasing it. */
function Memes() {
  const { data, isError } = useGetMemeBoard(live)
  if (!data) return <Waiting failed={isError} />
  const ranked = rankMemes(data.memes) // same order and score as the big screen
  const podium = ranked.slice(0, 3)
  const chase = ranked.slice(3, 10)
  return (
    <>
      <h1>
        Meme of <em>hackaTUM</em>
      </h1>
      <p>
        <strong>{formatFull(data.votes)}</strong> votes · <strong>{formatFull(data.memes.length)}</strong> memes
      </p>
      {data.memes.length === 0 && <p>The battle starts soon.</p>}
      {podium.length > 0 && (
        <ol className="po-podium" aria-label="Top 3">
          {podium.map((m, i) => {
            return (
              <li key={m.id} className={`po-place po-place--${i + 1}`}>
                <div className="po-pic">
                  <img src={m.src} alt={`The meme in place ${i + 1}`} loading="lazy" />
                </div>
                <p className="po-step">
                  <b>{i + 1}</b>
                  <span>
                    Score <strong>{memeScore(m)}</strong>
                    <small>{duelRecord(m)}</small>
                  </span>
                </p>
              </li>
            )
          })}
        </ol>
      )}
      {chase.length > 0 && (
        <ol className="po-chase" aria-label="Chasing the podium">
          {chase.map((m, i) => {
            return (
              <li key={m.id}>
                <b>{i + 4}</b>
                <img src={m.src} alt="" loading="lazy" />
                <span className="po-bar">
                  <i style={{ width: `${memeScore(m)}%` }} />
                </span>
                <span className="po-pct">{memeScore(m)}</span>
              </li>
            )
          })}
        </ol>
      )}
      {data.memes.length > 0 && <p className="po-explain">Score = share of duels won. Every meme starts with 2 wins and 2 losses, so one lucky duel isn’t enough.</p>}
    </>
  )
}

/** Coffee: one big number, a few silly comparisons, the cup stack and the last hours. */
function Coffee() {
  const { data, isError } = useGetCoffee(live)
  if (!data) return <Waiting failed={isError} />
  const total = data.total
  const litres = total * CUP_LITRES
  const days = (total * MINUTES_PER_CUP) / 60 / 24
  const { stackM, landmark, share } = cupStack(total)
  const recent = data.hours.slice(-12)
  const peak = Math.max(...recent, 1)
  return (
    <>
      <h1>
        Coffee <em>counter</em>
      </h1>
      <div className="po-hero">
        <strong>{formatFull(total)}</strong>
        <span>coffees at hackaTUM so far</span>
        <small>
          <i className="po-dot" /> +{formatFull(recent[recent.length - 1] ?? 0)} this hour
        </small>
      </div>

      <h2 className="po-sub">That’s about</h2>
      <ul className="po-facts">
        <li>
          <strong>{litres < 10 ? litres.toFixed(1) : formatFull(litres)}</strong>
          <span>Maß of coffee</span>
        </li>
        <li>
          <strong>{(litres / BATHTUB_LITRES).toFixed(litres < BATHTUB_LITRES ? 2 : 1)}</strong>
          <span>bathtubs full</span>
        </li>
        <li>
          <strong>{days.toFixed(1)}</strong>
          <span>days for one person, a cup every {MINUTES_PER_CUP} min</span>
        </li>
      </ul>

      <figure className="po-stack">
        <StackFigure stackM={stackM} landmark={landmark} />
        <figcaption>
          Stacked up, the cups reach <strong>{Math.round(share * 100)} %</strong> of {landmark.what}.
        </figcaption>
      </figure>

      <section className="po-hours" aria-label="Coffees per hour, last 12 hours">
        <h2 className="po-sub">Coffees per hour</h2>
        <div className="po-bars">
          {recent.map((v, i) => (
            <span key={i} className={i === recent.length - 1 ? 'is-now' : ''} style={{ height: `${Math.max(4, (v / peak) * 100)}%` }} title={`${v} coffees`} />
          ))}
        </div>
        <div className="po-bars-axis">
          <span>12 h ago</span>
          <span>now</span>
        </div>
      </section>
    </>
  )
}

/** Re-render every half minute, so "2 min ago" stays true. */
function useNow(everyMs = 30_000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), everyMs)
    return () => clearInterval(timer)
  }, [everyMs])
  return now
}

// The wall's colours: each compliment gets one, the newest is always blue.
const BUBBLE_COLORS = ['yellow', 'sky', 'mist', 'blue', 'ink'] as const
const NEW_FOR_MS = 15 * 60_000

/** Compliments: a small version of the wall on the big screen, newest first. */
function Compliments() {
  const { data, isError } = useGetCompliments(live)
  const now = useNow()
  if (!data) return <Waiting failed={isError} />
  return (
    <section className="pw">
      <h1>
        Love <em>hackaTUM?</em> Say it.
      </h1>
      <p className="pw-count">
        <strong>{formatFull(data.total)}</strong> compliments so far · each one is checked before it shows up
      </p>
      {data.items.length === 0 ? (
        <p className="pw-empty">The first one is on its way. Maybe it’s yours?</p>
      ) : (
        <div className="pw-field">
          {data.items.flatMap((c, i) => {
            const color = i === 0 ? 'blue' : BUBBLE_COLORS[(i * 2) % BUBBLE_COLORS.length]
            const bubble = (
              <div
                key={c.id}
                className={`pw-bubble cw--${color} ${c.text.length > 42 ? 'is-wide' : ''} ${i % 2 ? 'is-flip' : ''}`}
                style={{ '--tilt': `${((i * 37) % 7) - 3}deg` } as CSSProperties}
              >
                <svg viewBox="0 0 230 200" className="pw-shape" preserveAspectRatio="none" aria-hidden="true">
                  <path d={BUBBLE_PATHS[(i * 3) % BUBBLE_PATHS.length]} />
                </svg>
                <p>{c.text}</p>
                {i === 0 && now - c.created_at < NEW_FOR_MS && <span className="pw-new">new</span>}
              </div>
            )
            if (i % 2 === 0) return [bubble]
            // a small empty bubble now and then, like on the wall
            const deco = (
              <div key={`deco-${c.id}`} className={`pw-deco cw--${BUBBLE_COLORS[(i + 3) % BUBBLE_COLORS.length]}`} aria-hidden="true">
                <svg viewBox="0 0 230 200" className="pw-shape" preserveAspectRatio="none">
                  <path d={BUBBLE_PATHS[(i * 5) % BUBBLE_PATHS.length]} />
                </svg>
                {i % 4 === 1 ? (
                  <svg viewBox="0 0 24 24" className="pw-deco-mark">
                    <path d={HEART} />
                  </svg>
                ) : (
                  <svg viewBox="0 0 52 12" className="pw-deco-mark pw-deco-mark--dots">
                    <circle cx="6" cy="6" r="6" />
                    <circle cx="26" cy="6" r="6" />
                    <circle cx="46" cy="6" r="6" />
                  </svg>
                )}
              </div>
            )
            return [bubble, deco]
          })}
        </div>
      )}
    </section>
  )
}
