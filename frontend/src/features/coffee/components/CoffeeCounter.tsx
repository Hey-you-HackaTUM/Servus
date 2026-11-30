import { MINUTES_PER_CUP, coffeeFacts, cupStack } from '../lib/coffeeFacts'
import { formatFull } from '../../../shared/lib/format'
import { HourChart } from './HourChart'
import { StackFigure } from './StackFigure'

/** Coffee counter: one big number, silly comparisons, cups stacked against a Munich landmark, coffees per hour. */
export function CoffeeCounter({ hours }: { hours: number[] }) {
  const total = hours.reduce((s, v) => s + v, 0)
  const { litres, bathtubs, days } = coffeeFacts(total)
  const { stackM, landmark, share } = cupStack(total)

  return (
    <div className="cc">
      <section className="cc-main">
        <p className="cc-label">Coffees at hackaTUM so far</p>
        <div className="cc-count">
          <div className="cc-number">{formatFull(total)}</div>
          <span key={total} className="cc-plus" aria-hidden="true">
            +1
          </span>
        </div>
        <p className="sc-sub">
          since Friday 18:00 · <strong>+{hours[hours.length - 1]}</strong> this hour
        </p>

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
          <HourChart hours={hours} />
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
