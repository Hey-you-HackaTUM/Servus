import { useGetCoffee } from '../../../api/generated/challenges/challenges'
import { POLL_FAST_MS } from '../../../api/polling'
import { MINUTES_PER_CUP, coffeeFacts, cupStack } from '../lib/coffeeFacts'
import { formatFull } from '../../../shared/lib/format'
import { LoadingNote } from '../../../shared/ui/LoadingNote'
import { StackFigure } from './StackFigure'

const live = { query: { refetchInterval: POLL_FAST_MS } }

/** Coffee: one big number, a few silly comparisons, the cup stack and the last hours. */
export function PhoneCoffee() {
  const { data, isError } = useGetCoffee(live)
  if (!data) return <LoadingNote failed={isError} />
  const total = data.total
  const { litres, bathtubs, days } = coffeeFacts(total)
  const { stackM, landmark, share } = cupStack(total)
  const recent = data.hours.slice(-12)
  const peak = Math.max(...recent, 1)
  return (
    <>
      <h1>
        Coffee <em>counter</em>
      </h1>
      <div className="po-hero">
        <strong>{formatFull(total)}</strong>
        <span>coffees at hackaTUM so far</span>
        <small>
          <i className="po-dot" /> +{formatFull(recent[recent.length - 1] ?? 0)} this hour
        </small>
      </div>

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
          Stacked up, the cups reach <strong>{Math.round(share * 100)} %</strong> of {landmark.what}.
        </figcaption>
      </figure>

      <section className="po-hours" aria-label="Coffees per hour, last 12 hours">
        <h2 className="po-sub">Coffees per hour</h2>
        <div className="po-bars">
          {recent.map((v, i) => (
            <span key={i} className={i === recent.length - 1 ? 'is-now' : ''} style={{ height: `${Math.max(4, (v / peak) * 100)}%` }} title={`${v} coffees`} />
          ))}
        </div>
        <div className="po-bars-axis">
          <span>12 h ago</span>
          <span>now</span>
        </div>
      </section>
    </>
  )
}
