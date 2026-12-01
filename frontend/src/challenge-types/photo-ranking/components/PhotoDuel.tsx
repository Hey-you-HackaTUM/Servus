import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { getGetChallengeResultsQueryKey } from '../../../api/generated/challenges/challenges'
import type { PhotoResponse } from '../../../api/generated/model'
import { useVotePhoto } from '../../../api/generated/photo-ranking/photo-ranking'
import { ToResults } from '../../../features/challenges/components/ToResults'
import { screenPath } from '../../../features/challenges/lib/paths'
import { voterId } from '../../../shared/lib/voterId'
import { Done } from '../../../shared/ui/Done'
import { FlowFailure } from '../../../shared/ui/FlowFailure'
import { Icon } from '../../../shared/ui/Icon'
import { VersusPair } from '../../../shared/ui/VersusPair'
import { pickPair } from '../lib/pickPair'
import type { PhotoWording } from '../lib/wording'
import { PhotoPicture } from './PhotoPicture'
import { PhotoUpload } from './PhotoUpload'

const VOTES_PER_ROUND = 5 // then on to the results (people can keep voting)

type Props = {
  slug: string
  photos: PhotoResponse[] // the photos that take part
  uploads: boolean // visitors may add their own
  wording: PhotoWording
}

/** This or that, as often as people like, and a way to upload their own. The designs bring the words. */
export function PhotoDuel({ slug, photos, uploads, wording }: Props) {
  const client = useQueryClient()
  const [view, setView] = useState<'vote' | 'upload'>('vote')
  const [seen, setSeen] = useState<number[]>([])
  const [pair, setPair] = useState<[number, number] | null>(null)
  const [voted, setVoted] = useState(0)
  const [roundEnd, setRoundEnd] = useState(VOTES_PER_ROUND)
  const vote = useVotePhoto({
    mutation: { onSettled: () => client.invalidateQueries({ queryKey: getGetChallengeResultsQueryKey(slug) }) },
  })

  const byId = new Map(photos.map((photo) => [photo.id, photo]))
  const first = pair && byId.get(pair[0])
  const second = pair && byId.get(pair[1])
  // The pair stays put while fresh data comes in; a new one is picked only when needed.
  if (!(first && second)) {
    const next = pickPair(photos, seen)
    if (next) setPair(next)
  }

  const next = () => {
    if (!pair) return
    const nowSeen = [...seen, ...pair]
    setSeen(nowSeen)
    setPair(pickPair(photos, nowSeen))
  }
  const choose = (winner: PhotoResponse, loser: PhotoResponse) => {
    vote.mutate({ slug, data: { winnerId: winner.id, loserId: loser.id, voterId: voterId() } }, { onSuccess: () => setVoted((count) => count + 1) })
    next()
  }

  if (view === 'upload' && uploads) return <PhotoUpload slug={slug} wording={wording} onBack={() => setView('vote')} />
  if (voted >= roundEnd)
    return (
      <Done title="Thanks for voting!">
        <p>See which {wording.one} is in the lead.</p>
        <ToResults slug={slug} stayLabel="Keep voting" onStay={() => setRoundEnd(voted + VOTES_PER_ROUND)} />
      </Done>
    )

  // Fresh start: a duel needs two photos
  if (photos.length < 2)
    return (
      <div className="c-form">
        <p className="c-small">
          The {wording.contest} starts as soon as two {wording.many} are in.{uploads && ' Got a good one?'}
        </p>
        {uploads && (
          <button type="button" className="c-btn" onClick={() => setView('upload')}>
            <Icon name="meme" size={18} /> Upload your {wording.one}
          </button>
        )}
      </div>
    )

  return (
    <div className="c-form">
      {/* the standings live in one place for everyone: the results */}
      <div className="c-step">
        <h2 className="c-question">This or that?</h2>
        {voted > 0 && <span className="c-points c-points--small">{voted} voted · thanks!</span>}
      </div>
      {first && second ? (
        <>
          <p className="c-small">Tap the one you like more. Stop whenever you like.</p>
          <VersusPair
            first={{ label: `Vote for the first ${wording.one}`, onVote: () => choose(first, second), picture: <PhotoPicture src={first.src} alt={`The first ${wording.one}`} /> }}
            second={{ label: `Vote for the second ${wording.one}`, onVote: () => choose(second, first), picture: <PhotoPicture src={second.src} alt={`The second ${wording.one}`} /> }}
          />
          <div className="c-links">
            <button type="button" className="c-link" onClick={next}>
              Skip this pair
            </button>
            <Link className="c-link" to={screenPath(slug)}>
              See the results
            </Link>
          </div>
        </>
      ) : (
        <>
          <p className="c-small">You have seen every {wording.one} for now. New ones show up here.</p>
          <Link className="c-btn" to={screenPath(slug)}>
            See the results
          </Link>
        </>
      )}
      <FlowFailure error={vote.error} />
      {uploads && (
        <>
          <div className="c-divider">
            <span>Got a {wording.one}?</span>
          </div>
          <button type="button" className="c-btn c-btn--ghost" onClick={() => setView('upload')}>
            <Icon name="meme" size={18} /> Upload your {wording.one}
          </button>
        </>
      )}
    </div>
  )
}
