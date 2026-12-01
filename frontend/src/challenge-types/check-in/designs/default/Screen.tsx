import type { CheckInResults, CheckInSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { ScreenFrame } from '../../../../features/screen/components/ScreenFrame'
import { BigCount } from '../../components/BigCount'
import { HourChart } from '../../components/HourChart'
import { newestBars } from '../../lib/hourBars'
import { perTap } from '../../lib/perTap'

const HOURS_SHOWN = 48

/** A check-in on the big screen in the plain look: the count, and how it grew hour by hour. */
export default function CheckInScreen({ challenge, results }: DesignProps<CheckInSettings, CheckInResults>) {
  const { unit = '' } = challenge.settings
  const adds = perTap(challenge.settings)
  return (
    <ScreenFrame challenge={challenge}>
      <div className="ci">
        <section className="ci-count">
          <BigCount label={challenge.title} results={results} unit={unit} />
        </section>
        <section className="ci-side">
          <p className="ci-how">{challenge.instruction}</p>
          {adds && (
            <p className="ci-tap">
              One tap counts <strong>{adds}</strong>
            </p>
          )}
          <div className="cc-chart-box">
            <h2>Per hour</h2>
            <HourChart chart={newestBars(results, HOURS_SHOWN)} unit={unit || 'counted'} />
          </div>
        </section>
      </div>
    </ScreenFrame>
  )
}
