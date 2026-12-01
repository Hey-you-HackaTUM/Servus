import type { CSSProperties } from 'react'
import { useGetCompliments } from '../../../api/generated/challenges/challenges'
import { POLL_FAST_MS } from '../../../api/polling'
import { useNow } from '../../../shared/hooks/useNow'
import { formatFull } from '../../../shared/lib/format'
import { LoadingNote } from '../../../shared/ui/LoadingNote'
import { HEART, ROOMY_PATHS } from '../lib/wallShapes'

const live = { query: { refetchInterval: POLL_FAST_MS } }

// The wall's colours: each compliment gets one, the newest is always blue.
const BUBBLE_COLORS = ['yellow', 'sky', 'mist', 'blue', 'ink'] as const
const NEW_FOR_MS = 15 * 60_000
const NEW_CHECK_MS = 30_000 // how often the "new" mark is looked at again

/** Compliments: a small version of the wall on the big screen, newest first. */
export function PhoneCompliments() {
  const { data, isError } = useGetCompliments(live)
  const now = useNow(NEW_CHECK_MS)
  if (!data) return <LoadingNote failed={isError} />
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
                  <path d={ROOMY_PATHS[(i * 3) % ROOMY_PATHS.length]} />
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
                  <path d={ROOMY_PATHS[(i * 5) % ROOMY_PATHS.length]} />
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
