import type { CheckInResults } from '../../../../../api/generated/model'
import { formatFull } from '../../../../../shared/lib/format'
import { BigCount } from '../../../components/BigCount'
import { HourChart } from '../../../components/HourChart'
import { newestBars } from '../../../lib/hourBars'
import { MINUTES_PER_CUP, coffeeFacts, cupStack } from '../lib/coffeeFacts'
import { StackFigure } from './StackFigure'
import '../coffee.css'

const HOURS_SHOWN = 72 // a weekend, bar by bar

/** Coffee counter: one big number, silly comparisons, the cups stacked against a landmark, coffees per hour. */
export function CoffeeCounter({ results }: { results: CheckInResults }) {
  const { litres, bathtubs, days } = coffeeFacts(results.total)
  const { stackM, landmark, share } = cupStack(results.total)

  return (
    <div className="cc">
      <section className="cc-main">
        <BigCount label="Coffees so far" results={results} />

        <div className="cc-facts">
          <div className="cc-fact cc-fact--blue">
            <strong>{litres < 10 ? litres.toFixed(1) : formatFull(litres)} Maß</strong>
            <span>of coffee. Oktoberfest, but everyone is awake.</span>
          </div>
          <div className="cc-fact cc-fact--ink">
            <strong>{bathtubs.toFixed(bathtubs < 1 ? 2 : 1)} bathtubs</strong>
            <span>filled to the brim with filter coffee</span>
          </div>
          <div className="cc-fact cc-fact--white">
            <strong>{days.toFixed(1)} days</strong>
            <span>if one person drank them all, one every {MINUTES_PER_CUP} minutes</span>
          </div>
        </div>

        <div className="cc-chart-box">
          <h2>Coffees per hour</h2>
          <HourChart chart={newestBars(results, HOURS_SHOWN)} unit="coffees" spike={{ hour: 3, note: (cups) => `3 AM: ${cups} cups` }} />
        </div>
      </section>

      <section className="cc-side">
        <StackFigure stackM={stackM} landmark={landmark} />
        <p className="cc-caption">
          Stacked up, the cups reach <strong>{Math.round(share * 100)} %</strong> of {landmark.what}.
        </p>
      </section>
    </div>
  )
}
