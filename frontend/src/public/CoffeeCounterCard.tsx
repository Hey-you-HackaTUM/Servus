import type { CoffeeCounter } from '../api/client'
import { coffeeFacts, formatLitres } from './coffee'

export function CoffeeCounterCard({ coffee }: { coffee: CoffeeCounter }) {
  const { next, progress, lake } = coffeeFacts(coffee.ml)
  return (
    <div className="card card--ink coffee-total">
      <strong>{formatLitres(coffee.ml)}</strong>
      <span>
        {coffee.cups} {coffee.cups === 1 ? 'coffee' : 'coffees'} so far
      </span>
      <div className="bar" role="progressbar" aria-label={`Progress to ${next.label}`} aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
        <i style={{ width: `${progress * 100}%` }} />
      </div>
      <span>{progress < 1 ? `Next stop: ${next.label} (${next.litres} L)` : `We filled ${next.label}!`}</span>
      <p>{lake}</p>
    </div>
  )
}
