import type { TextAnswerResults, TextAnswerSettings } from '../../../../api/generated/model'
import { POLL_FAST_MS } from '../../../../api/polling'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { ScreenFrame } from '../../../../features/screen/components/ScreenFrame'
import { formatFull } from '../../../../shared/lib/format'
import { Headline } from '../../../../shared/ui/Headline'
import { useArrivals } from '../../hooks/useArrivals'
import '../../text-answer.css'

const SHOWN = 12 // three columns of four cards
const FRESH_MS = 4 * POLL_FAST_MS // how long a new answer stands out

/** Text answers on the big screen in the plain look: the question, and the newest answers as cards. */
export default function TextAnswerScreen({ challenge, results }: DesignProps<TextAnswerSettings, TextAnswerResults>) {
  const shown = results.answers.slice(0, SHOWN)
  const fresh = useArrivals(shown.map((answer) => answer.id), FRESH_MS)

  return (
    <ScreenFrame challenge={challenge}>
      <div className="ta">
        <section className="ta-ask">
          <h1 className="sc-title">
            <Headline text={challenge.title} />
          </h1>
          {challenge.instruction && <p className="ta-how">{challenge.instruction}</p>}
          <p className="sc-sub">
            <strong>{formatFull(results.total)}</strong> answers so far · each one is checked before it shows up
          </p>
        </section>
        {shown.length === 0 ? (
          <p className="ta-empty">The first answer is on its way. Maybe it’s yours?</p>
        ) : (
          <ul className="ta-cards">
            {shown.map((answer) => (
              <li key={answer.id} className={fresh.has(answer.id) ? 'is-fresh' : ''}>
                {answer.text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </ScreenFrame>
  )
}
