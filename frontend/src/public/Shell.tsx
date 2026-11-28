import type { ReactNode } from 'react'
import type { ChallengeSlug } from '../api/client'
import { CHALLENGES } from './challenges'

type Props = { slug: ChallengeSlug; paused?: boolean; offline: boolean; children: ReactNode }

/** Phone page of one challenge: what to do, the action, and a way to the wall. */
export function Shell({ slug, paused, offline, children }: Props) {
  const { label, title, intro } = CHALLENGES[slug]
  return (
    <main className="phone">
      <header className="phone-head">
        <a className="say" href="/wall">
          Servus!
        </a>
        <span className="label-pill">{label}</span>
        <h1>
          {title[0]}
          <em>{title[1]}</em>
        </h1>
        <p>{intro}</p>
      </header>

      {offline && (
        <p className="notice" role="status">
          No connection right now. We keep trying.
        </p>
      )}
      {paused ? <p className="card card--ink">This challenge is taking a break. Back soon!</p> : children}

      <a className="wall-link" href="/wall">
        See the wall →
      </a>
    </main>
  )
}
