import { useQueryClient } from '@tanstack/react-query'
import { useRemoveLatestCoffee } from '../../api/generated/admin/admin'
import { useGetCoffee, useGetMemeBoard } from '../../api/generated/challenges/challenges'
import type { LiveQuestId } from '../../lib/challenges'
import { formatFull } from '../../lib/format'

type Props = { questId: LiveQuestId; done: number; scans: number; onMemes: () => void; onReview: () => void }

/** The live numbers of a real challenge, with the action that belongs to it. */
export function ChallengeStatus({ questId, done, scans, onMemes, onReview }: Props) {
  const client = useQueryClient()
  const coffee = useGetCoffee({ query: { enabled: questId === 'hack-coffee' } })
  const board = useGetMemeBoard({ query: { enabled: questId === 'hack-memes' } })
  const undo = useRemoveLatestCoffee({ mutation: { onSettled: () => client.invalidateQueries() } })
  const unit = { 'hack-memes': 'votes', 'hack-coffee': 'coffees', 'hack-kind': 'compliments shown' }[questId]

  return (
    <div className="challenge-status">
      <p>
        <strong>{formatFull(done)}</strong> {unit} · {formatFull(scans)} sticker scans
        {questId === 'hack-memes' && board.data && <> · {board.data.memes.length} memes</>}
      </p>
      {questId === 'hack-memes' && (
        <button type="button" className="btn btn-primary btn-small" onClick={onMemes}>
          Manage memes
        </button>
      )}
      {questId === 'hack-kind' && (
        <button type="button" className="btn btn-primary btn-small" onClick={onReview}>
          Open review
        </button>
      )}
      {questId === 'hack-coffee' && (
        <button
          type="button"
          className="btn btn-quiet btn-small"
          disabled={undo.isPending || !coffee.data?.total}
          onClick={() => window.confirm('Take back the latest coffee?') && undo.mutate()}
        >
          Remove latest coffee
        </button>
      )}
      <small>Title, text and the Live switch change the public pages. The other fields stay on this desk.</small>
    </div>
  )
}
