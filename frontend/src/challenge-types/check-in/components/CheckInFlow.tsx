import { useQueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { getGetChallengeResultsQueryKey } from '../../../api/generated/challenges/challenges'
import { useCheckIn } from '../../../api/generated/check-in/check-in'
import { ToResults } from '../../../features/challenges/components/ToResults'
import { formatFull } from '../../../shared/lib/format'
import { Done } from '../../../shared/ui/Done'
import { FlowFailure } from '../../../shared/ui/FlowFailure'

type Props = {
  slug: string
  total: number // counted so far
  counted: string // what the number counts: "coffees counted so far"
  action: ReactNode // on the button
  thanks: (total: number) => { title: string; text: string } // after the tap, with the new total
}

/** One tap is counted, then on to the results. The designs bring the words. */
export function CheckInFlow({ slug, total, counted, action, thanks }: Props) {
  const client = useQueryClient()
  const add = useCheckIn({
    mutation: { onSuccess: (results) => client.setQueryData(getGetChallengeResultsQueryKey(slug), results) },
  })

  if (add.isSuccess) {
    const { title, text } = thanks(add.data.total)
    return (
      <Done title={title}>
        <p>{text}</p>
        <ToResults slug={slug} stayLabel="Stay here" onStay={() => add.reset()} />
      </Done>
    )
  }
  return (
    <div className="c-form">
      <p className="c-small">
        <strong>{formatFull(total)}</strong> {counted}
      </p>
      <button type="button" className="c-btn" disabled={add.isPending} onClick={() => add.mutate({ slug })}>
        {add.isPending ? 'Counting…' : action}
      </button>
      <FlowFailure error={add.error} />
    </div>
  )
}
