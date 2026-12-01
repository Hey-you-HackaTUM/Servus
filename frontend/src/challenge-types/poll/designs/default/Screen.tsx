import type { PollResults, PollSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { ScreenFrame } from '../../../../features/screen/components/ScreenFrame'
import { formatFull } from '../../../../shared/lib/format'
import { Headline } from '../../../../shared/ui/Headline'
import { PollBars } from '../../components/PollBars'

const MANY = 5

/** A poll on the big screen in the plain look: the question and a bar per option. */
export default function PollScreen({ challenge, results }: DesignProps<PollSettings, PollResults>) {
  return (
    <ScreenFrame challenge={challenge} join="Cast your vote">
      {/* many options: smaller rows, so all of them fit */}
      <div className={`pl ${results.options.length > MANY ? 'pl--many' : ''}`}>
        <section className="pl-ask">
          <h1 className="sc-title">
            <Headline text={challenge.title} />
          </h1>
          {challenge.instruction && <p className="pl-how">{challenge.instruction}</p>}
          <p className="sc-sub">
            <strong>{formatFull(results.total)}</strong> votes so far
          </p>
        </section>
        <PollBars results={results} />
      </div>
    </ScreenFrame>
  )
}
