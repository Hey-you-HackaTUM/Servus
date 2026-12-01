import type { PollResults } from '../../../api/generated/model'
import { formatFull } from '../../../shared/lib/format'
import { percent } from '../lib/percent'
import '../poll.css'

type Props = {
  results: PollResults
  mine?: number | null // the option this browser chose
}

/** Every option of a poll with its share as a bar. The place it stands in gives it its size and colours. */
export function PollBars({ results, mine }: Props) {
  return (
    <ul className="pb">
      {results.options.map((option) => (
        <li key={option.id} className={option.id === mine ? 'is-mine' : ''}>
          <div className="pb-row">
            <span>{option.label}</span>
            <strong>{percent(option.votes, results.total)} %</strong>
          </div>
          <div className="pb-bar" title={`${formatFull(option.votes)} votes`}>
            <i style={{ width: `${percent(option.votes, results.total)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
