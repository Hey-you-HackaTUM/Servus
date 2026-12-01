import { useQueryClient } from '@tanstack/react-query'
import { getGetCoffeeQueryKey, useCountCoffee, useGetCoffee } from '../../../api/generated/challenges/challenges'
import type { ApiError } from '../../../api/http'
import { POLL_MEDIUM_MS } from '../../../api/polling'
import { coffeeFacts } from '../lib/coffeeFacts'
import { formatFull } from '../../../shared/lib/format'
import { Icon } from '../../../shared/ui/Icon'
import { Done } from '../../../shared/ui/Done'
import { FlowFailure } from '../../../shared/ui/FlowFailure'
import { ToOverview } from '../../challenges/components/ToOverview'

/** The coffee counter: one tap counts a coffee, then on to the overview. */
export function CoffeeFlow() {
  const client = useQueryClient()
  const { data } = useGetCoffee({ query: { refetchInterval: POLL_MEDIUM_MS } })
  const add = useCountCoffee<ApiError>({
    mutation: { onSuccess: (stats) => client.setQueryData(getGetCoffeeQueryKey(), stats) },
  })

  if (add.isSuccess) {
    const total = add.data.total
    return (
      <Done title={`Coffee #${formatFull(total)}`}>
        <p>
          That makes {coffeeFacts(total).litres.toFixed(1)} Maß of coffee at hackaTUM. Have a glass of water too.
        </p>
        <ToOverview scene="coffee" stayLabel="Stay here" onStay={() => add.reset()} />
      </Done>
    )
  }
  return (
    <div className="c-form">
      {data && (
        <p className="c-small">
          <strong>{formatFull(data.total)}</strong> coffees counted so far
        </p>
      )}
      <button type="button" className="c-btn" disabled={add.isPending} onClick={() => add.mutate()}>
        <Icon name="coffee" size={18} /> {add.isPending ? 'Counting…' : 'Count my coffee'}
      </button>
      <FlowFailure error={add.error} />
    </div>
  )
}
