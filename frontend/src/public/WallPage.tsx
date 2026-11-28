import type { ReactNode } from 'react'
import { getState } from '../api/client'
import type { ChallengeSlug, Entry } from '../api/client'
import { usePolling } from '../hooks/usePolling'
import { CHALLENGES, MEME_PROMPT } from './challenges'
import { CoffeeCounterCard } from './CoffeeCounterCard'
import { QrCode } from './QrCode'

const ON_WALL = 4

function Tile({ slug, paused, children }: { slug: ChallengeSlug; paused?: boolean; children: ReactNode }) {
  const { path, label, title, intro } = CHALLENGES[slug]
  return (
    <section className="tile">
      <header>
        <span className="label-pill">{label}</span>
        <h2>
          {title[0]}
          <em>{title[1]}</em>
        </h2>
        <p>{intro}</p>
      </header>
      <div className="tile-join">
        <QrCode path={path} />
        <p>
          <strong>{paused ? 'Taking a break' : 'Scan & join'}</strong>
          <a href={path}>or tap here</a>
        </p>
      </div>
      <div className="tile-live">{children}</div>
    </section>
  )
}

function Quotes({ entries, empty }: { entries: Entry[] | undefined; empty: string }) {
  if (!entries?.length) return <p className="empty-note">{empty}</p>
  return (
    <ul className="quotes">
      {entries.slice(0, ON_WALL).map((e) => (
        <li key={e.id}>{e.text}</li>
      ))}
    </ul>
  )
}

/** The digital stand-in for places around the city: all three challenges side by side. */
export function WallPage() {
  const { data, offline } = usePolling(getState)
  return (
    <main className="wall">
      <header className="wall-head">
        <span className="say">Servus!</span>
        <h1>
          Pick a challenge, <em>smile</em>
        </h1>
        {offline && <p className="notice">No connection right now.</p>}
      </header>
      <div className="tiles">
        <Tile slug="meme" paused={data?.meme.paused}>
          <p className="card card--blue prompt">{MEME_PROMPT}</p>
          <Quotes entries={data?.meme.entries} empty="Waiting for the first punchline." />
        </Tile>
        <Tile slug="coffee" paused={data?.coffee.paused}>
          {data && <CoffeeCounterCard coffee={data.coffee} />}
        </Tile>
        <Tile slug="compliments" paused={data?.compliments.paused}>
          <Quotes entries={data?.compliments.entries} empty="Waiting for the first compliment." />
        </Tile>
      </div>
    </main>
  )
}
