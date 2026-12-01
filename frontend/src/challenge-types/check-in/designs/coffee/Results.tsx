import type { CheckInResults, CheckInSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { formatFull } from '../../../../shared/lib/format'
import { CountHero } from '../../components/CountHero'
import { RecentHours } from '../../components/RecentHours'
import { StackFigure } from './components/StackFigure'
import { MINUTES_PER_CUP, coffeeFacts, cupStack } from './lib/coffeeFacts'
import './coffee.css'

/** Coffee in a narrow column: the count, a few silly comparisons, the cup stack and the last hours. */
export default function CoffeeResults({ results }: DesignProps<CheckInSettings, CheckInResults>) {
  const { litres, bathtubs, days } = coffeeFacts(results.total)
  const { stackM, landmark, share } = cupStack(results.total)
  return (
    <>
      <CountHero label="coffees so far" results={results} />

      <h2 className="po-sub">That’s about</h2>
      <ul className="po-facts">
        <li>
          <strong>{litres < 10 ? litres.toFixed(1) : formatFull(litres)}</strong>
          <span>Maß of coffee</span>
        </li>
        <li>
          <strong>{bathtubs.toFixed(bathtubs < 1 ? 2 : 1)}</strong>
          <span>bathtubs full</span>
        </li>
        <li>
          <strong>{days.toFixed(1)}</strong>
          <span>days for one person, a cup every {MINUTES_PER_CUP} min</span>
        </li>
      </ul>

      <figure className="po-stack">
        <StackFigure stackM={stackM} landmark={landmark} />
        <figcaption>
          Stacked up, the cups reach <strong>{Math.round(share * 100)} %</strong> of {landmark.what}.
        </figcaption>
      </figure>

      <RecentHours title="Coffees per hour" results={results} unit="coffees" />
    </>
  )
}
