import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getGetMemeBoardQueryKey, useGetMemeBoard, useVoteMeme } from '../../../api/generated/challenges/challenges'
import type { Meme } from '../../../api/generated/model'
import type { ApiError } from '../../../api/http'
import { POLL_SLOW_MS } from '../../../api/polling'
import { Icon } from '../../../shared/ui/Icon'
import { NO_CONNECTION } from '../../../shared/lib/messages'
import { overviewUrl } from '../../challenges/lib/overviewUrl'
import { voterId } from '../lib/voter'
import { Done } from '../../../shared/ui/Done'
import { FlowFailure } from '../../../shared/ui/FlowFailure'
import { MemePicture } from './MemePicture'
import { MemeUpload } from './MemeUpload'
import { ToOverview } from '../../challenges/components/ToOverview'
import { VersusPair } from '../../../shared/ui/VersusPair'

const VOTES_PER_ROUND = 5 // then on to the overview (people can keep voting)

/** Two memes this device hasn't seen yet, the ones with the fewest duels first (so new uploads get votes). */
function pickPair(memes: Meme[], seen: string[]): [string, string] | null {
  const fresh = memes
    .filter((m) => !seen.includes(m.id))
    .map((m) => ({ m, order: m.duels + Math.random() * 3 }))
    .sort((a, b) => a.order - b.order)
  return fresh.length >= 2 ? [fresh[0].m.id, fresh[1].m.id] : null
}

/** The meme battle: this or that, as often as people like, and a way to upload their own. */
export function MemeFlow({ uploads }: { uploads: boolean }) {
  const client = useQueryClient()
  const { data, isError } = useGetMemeBoard({ query: { refetchInterval: POLL_SLOW_MS } })
  const [view, setView] = useState<'vote' | 'upload'>('vote')
  const [seen, setSeen] = useState<string[]>([])
  const [pair, setPair] = useState<[string, string] | null>(null)
  const [voted, setVoted] = useState(0)
  const [roundEnd, setRoundEnd] = useState(VOTES_PER_ROUND)
  const vote = useVoteMeme<ApiError>({
    mutation: { onSettled: () => client.invalidateQueries({ queryKey: getGetMemeBoardQueryKey() }) },
  })

  const byId = new Map((data?.memes ?? []).map((m) => [m.id, m]))
  const first = pair && byId.get(pair[0])
  const second = pair && byId.get(pair[1])
  // The pair stays put while fresh data comes in; a new one is picked only when needed.
  if (data && !(first && second)) {
    const next = pickPair(data.memes, seen)
    if (next) setPair(next)
  }

  const next = () => {
    if (!pair || !data) return
    const nowSeen = [...seen, ...pair]
    setSeen(nowSeen)
    setPair(pickPair(data.memes, nowSeen))
  }
  const choose = (winner: Meme, loser: Meme) => {
    vote.mutate(
      { data: { winner_id: winner.id, loser_id: loser.id, voter_id: voterId() } },
      { onSuccess: () => setVoted((v) => v + 1) },
    )
    next()
  }

  if (view === 'upload' && uploads) return <MemeUpload onBack={() => setView('vote')} />
  if (!data) return <p className="c-small">{isError ? NO_CONNECTION : 'Loading memes…'}</p>
  if (voted >= roundEnd)
    return (
      <Done title="Thanks for voting!">
        <p>See which meme is in the lead.</p>
        <ToOverview scene="memes" stayLabel="Keep voting" onStay={() => setRoundEnd(voted + VOTES_PER_ROUND)} />
      </Done>
    )

  // Fresh start: a duel needs two memes
  if (data.memes.length < 2)
    return (
      <div className="c-form">
        <p className="c-small">The battle starts as soon as two memes are in.{uploads && ' Got a good one?'}</p>
        {uploads && (
          <button type="button" className="c-btn" onClick={() => setView('upload')}>
            <Icon name="meme" size={18} /> Upload your meme
          </button>
        )}
      </div>
    )

  return (
    <div className="c-form">
      {/* the standings live in one place for everyone: the overview (/screen) */}
      <div className="c-step">
        <h2 className="c-question">This or that?</h2>
        {voted > 0 && <span className="c-points c-points--small">{voted} voted · thanks!</span>}
      </div>
      {first && second ? (
        <>
          <p className="c-small">Tap the one you like more. Stop whenever you like.</p>
          <VersusPair
            first={{ label: 'Vote for the first meme', onVote: () => choose(first, second), picture: <MemePicture meme={first} /> }}
            second={{ label: 'Vote for the second meme', onVote: () => choose(second, first), picture: <MemePicture meme={second} /> }}
          />
          <div className="c-links">
            <button type="button" className="c-link" onClick={next}>
              Skip this pair
            </button>
            <a className="c-link" href={overviewUrl('memes')}>
              See the overview
            </a>
          </div>
        </>
      ) : (
        <>
          <p className="c-small">You have seen every meme for now. New ones show up here.</p>
          <a className="c-btn" href={overviewUrl('memes')}>
            See the overview
          </a>
        </>
      )}
      <FlowFailure error={vote.error} />
      {uploads && (
        <>
          <div className="c-divider">
            <span>Got a meme?</span>
          </div>
          <button type="button" className="c-btn c-btn--ghost" onClick={() => setView('upload')}>
            <Icon name="meme" size={18} /> Upload your meme
          </button>
        </>
      )}
    </div>
  )
}
