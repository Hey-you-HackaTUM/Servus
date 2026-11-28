import { useState } from 'react'
import { useGetCoffee, useGetCompliments, useGetMemeBoard } from '../api/generated/challenges/challenges'
import { formatFull } from '../lib/format'
import type { Scene } from '../lib/overview'
import { CUP_HEIGHT_M, CUP_LITRES } from '../mocks/hackatumData'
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

function Memes() {
  const { data, isError } = useGetMemeBoard(live)
  if (!data) return <Waiting failed={isError} />
  return (
    <>
      <h1>
        Meme of <em>hackaTUM</em>
      </h1>
      <p>{formatFull(data.votes)} votes so far</p>
      {data.memes.length === 0 && <p>The battle starts soon.</p>}
      <ol className="po-memes">
        {data.memes.slice(0, 10).map((m, i) => (
          <li key={m.id}>
            <img src={m.src} alt={m.title || 'Meme'} loading="lazy" />
            <p>
              <b>{i + 1}</b>
              <span>{m.title || 'Untitled'}</span>
              <small>{m.duels ? `${Math.round((m.wins / m.duels) * 100)} % won` : 'new'}</small>
            </p>
          </li>
        ))}
      </ol>
    </>
  )
}

function Coffee() {
  const { data, isError } = useGetCoffee(live)
  if (!data) return <Waiting failed={isError} />
  return (
    <>
      <h1>
        Coffee <em>counter</em>
      </h1>
      <div className="po-card">
        <strong>{formatFull(data.total)}</strong>
        <span>coffees at hackaTUM so far</span>
        <span>
          +{data.hours[data.hours.length - 1]} this hour · {(data.total * CUP_LITRES).toFixed(1)} Maß · cups stacked{' '}
          {(data.total * CUP_HEIGHT_M).toFixed(1)} m high
        </span>
      </div>
    </>
  )
}

function Compliments() {
  const { data, isError } = useGetCompliments(live)
  if (!data) return <Waiting failed={isError} />
  return (
    <>
      <h1>
        Love <em>hackaTUM?</em> Say it.
      </h1>
      <p>{formatFull(data.total)} compliments so far</p>
      {data.items.length === 0 && <p>The first one is on its way.</p>}
      <ul className="po-list">
        {data.items.map((c) => (
          <li key={c.id}>{c.text}</li>
        ))}
      </ul>
    </>
  )
}
