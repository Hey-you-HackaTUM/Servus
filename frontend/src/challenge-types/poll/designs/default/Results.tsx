import type { PollResults, PollSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { formatFull } from '../../../../shared/lib/format'
import { PollBars } from '../../components/PollBars'

/** A poll in a narrow column in the plain look: a bar per option. */
export default function PollResultsColumn({ challenge, results }: DesignProps<PollSettings, PollResults>) {
  return (
    <section className="pl-card">
      {challenge.instruction && <h2 className="po-sub">{challenge.instruction}</h2>}
      <PollBars results={results} />
      <p className="pl-total">{formatFull(results.total)} votes so far</p>
    </section>
  )
}
