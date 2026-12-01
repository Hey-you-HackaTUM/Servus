import type { CSSProperties } from 'react'
import type { TextAnswerResults, TextAnswerSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { useNow } from '../../../../shared/hooks/useNow'
import { formatFull } from '../../../../shared/lib/format'
import { HEART, ROOMY_PATHS } from './lib/wallShapes'
import './compliment.css'

// The wall's colours: each compliment gets one, the newest is always blue.
const BUBBLE_COLORS = ['yellow', 'sky', 'mist', 'blue', 'ink'] as const
const NEW_FOR_MS = 15 * 60_000
const NEW_CHECK_MS = 30_000 // how often the "new" mark is looked at again

/** Compliments in a narrow column: a small version of the wall on the big screen, newest first. */
export default function ComplimentResults({ results }: DesignProps<TextAnswerSettings, TextAnswerResults>) {
  const now = useNow(NEW_CHECK_MS)
  return (
    <section className="pw">
      <p className="pw-count">
        <strong>{formatFull(results.total)}</strong> compliments so far · each one is checked before it shows up
      </p>
      {results.answers.length === 0 ? (
        <p className="pw-empty">The first one is on its way. Maybe it’s yours?</p>
      ) : (
        <div className="pw-field">
          {results.answers.flatMap((answer, i) => {
            const color = i === 0 ? 'blue' : BUBBLE_COLORS[(i * 2) % BUBBLE_COLORS.length]
            const bubble = (
              <div
                key={answer.id}
                className={`pw-bubble cw--${color} ${answer.text.length > 42 ? 'is-wide' : ''} ${i % 2 ? 'is-flip' : ''}`}
                style={{ '--tilt': `${((i * 37) % 7) - 3}deg` } as CSSProperties}
              >
                <svg viewBox="0 0 230 200" className="pw-shape" preserveAspectRatio="none" aria-hidden="true">
                  <path d={ROOMY_PATHS[(i * 3) % ROOMY_PATHS.length]} />
                </svg>
                <p>{answer.text}</p>
                {i === 0 && now - Date.parse(answer.approvedAt) < NEW_FOR_MS && <span className="pw-new">new</span>}
              </div>
            )
            if (i % 2 === 0) return [bubble]
            // a small empty bubble now and then, like on the wall
            const deco = (
              <div key={`deco-${answer.id}`} className={`pw-deco cw--${BUBBLE_COLORS[(i + 3) % BUBBLE_COLORS.length]}`} aria-hidden="true">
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
