import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getGetChallengeResultsQueryKey } from '../../../api/generated/challenges/challenges'
import type { PollResults } from '../../../api/generated/model'
import { useVotePoll } from '../../../api/generated/poll/poll'
import { formatFull } from '../../../shared/lib/format'
import { voterId } from '../../../shared/lib/voterId'
import { FlowFailure } from '../../../shared/ui/FlowFailure'
import { readOwnVote, storeOwnVote } from '../lib/ownVote'
import { PollBars } from './PollBars'

/** Pick one of a few answers, then see how everyone voted. A device has one vote and may change it. */
export function PollVote({ slug, results }: { slug: string; results: PollResults }) {
  const client = useQueryClient()
  const [stored, setStored] = useState(() => readOwnVote(slug))
  const [choosing, setChoosing] = useState(false) // changing a vote that was already given
  const vote = useVotePoll({
    mutation: {
      onSuccess: (counted, { data }) => {
        client.setQueryData(getGetChallengeResultsQueryKey(slug), counted)
        storeOwnVote(slug, data.optionId)
        setStored(data.optionId)
        setChoosing(false)
      },
    },
  })
  // the option chosen earlier may have been removed from the poll since
  const mine = results.options.some((option) => option.id === stored) ? stored : null

  if (mine === null || choosing) {
    return (
      <div className="c-form">
        <div className="c-options">
          {results.options.map((option, i) => (
            <button key={option.id} type="button" className="c-option" disabled={vote.isPending} onClick={() => vote.mutate({ slug, data: { optionId: option.id, voterId: voterId() } })}>
              <span>{String.fromCharCode(65 + i)}</span>
              {option.label}
            </button>
          ))}
        </div>
        <FlowFailure error={vote.error} />
      </div>
    )
  }
  return (
    <div className="c-form">
      <PollBars results={results} mine={mine} />
      <p className="c-small">{formatFull(results.total)} votes so far</p>
      <button type="button" className="c-link" onClick={() => setChoosing(true)}>
        Change my vote
      </button>
    </div>
  )
}
