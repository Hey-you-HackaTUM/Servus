import type { TextAnswerResults, TextAnswerSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { formatFull } from '../../../../shared/lib/format'
import '../../text-answer.css'

/** Text answers in a narrow column in the plain look: the newest first. */
export default function TextAnswerResultsColumn({ results }: DesignProps<TextAnswerSettings, TextAnswerResults>) {
  return (
    <>
      <p className="ta-count">
        <strong>{formatFull(results.total)}</strong> answers so far · each one is checked before it shows up
      </p>
      {results.answers.length === 0 ? (
        <p className="ta-none">The first answer is on its way. Maybe it’s yours?</p>
      ) : (
        <ul className="ta-list">
          {results.answers.map((answer) => (
            <li key={answer.id}>{answer.text}</li>
          ))}
        </ul>
      )}
    </>
  )
}
