import type { AdminMeme } from '../../../api/generated/model'

type Props = { meme: AdminMeme; onApprove: () => void; onDelete: () => void }

/** One meme. No title for now: titles could carry names, so they are neither shown nor asked for. */
export function MemeRow({ meme, onApprove, onDelete }: Props) {
  return (
    <li className={meme.status === 'pending' ? 'is-pending' : ''}>
      <a href={meme.src} target="_blank" rel="noreferrer">
        <img src={meme.src} alt="" loading="lazy" />
      </a>
      <div>
        <small>
          {meme.status === 'pending'
            ? 'Waiting for your OK'
            : meme.status === 'rejected'
              ? 'Rejected, not public (details in Moderation)'
              : `${meme.duels} duels · ${meme.wins} won · score ${Math.round(meme.rating)}`}
        </small>
        <span>
          {meme.status !== 'approved' && (
            <button type="button" className="btn btn-primary btn-small" onClick={onApprove}>
              Approve
            </button>
          )}
          <button type="button" className="btn btn-quiet btn-small" onClick={onDelete}>
            Delete
          </button>
        </span>
      </div>
    </li>
  )
}
