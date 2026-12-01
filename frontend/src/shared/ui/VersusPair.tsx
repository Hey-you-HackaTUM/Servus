import type { ReactNode } from 'react'

type Side = { label: string; onVote: () => void; picture: ReactNode }

/** Two pictures to choose from: tapping one is the vote. */
export function VersusPair({ first, second }: { first: Side; second: Side }) {
  return (
    <div className="c-versus">
      <button type="button" onClick={first.onVote} aria-label={first.label}>
        {first.picture}
      </button>
      <span className="c-or">or</span>
      <button type="button" onClick={second.onVote} aria-label={second.label}>
        {second.picture}
      </button>
    </div>
  )
}
