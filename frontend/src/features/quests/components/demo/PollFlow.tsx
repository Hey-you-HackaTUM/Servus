import { useState } from 'react'
import { formatFull } from '../../../../shared/lib/format'
import { pollTally } from '../../lib/pollTally'

type Props = { question: string; options: string[]; votes?: number[] }

/** Pick one of a few answers, then see how the city voted. */
export function PollFlow({ question, options, votes }: Props) {
  const [choice, setChoice] = useState<number | null>(null)
  const { counts, total } = pollTally(options.length, votes, choice)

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
