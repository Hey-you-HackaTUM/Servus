import type { PhotoResponse } from '../../../api/generated/model'
import { duelRecord } from '../lib/duelRecord'
import '../photo-ranking.css'

const SHOWN = 8 // two rows of four

/** The best photos as a plain grid for the big screen: place, picture, score. */
export function RankingGrid({ photos }: { photos: PhotoResponse[] }) {
  return (
    <ol className="rg" aria-label="The ranking">
      {photos.slice(0, SHOWN).map((photo, i) => (
        <li key={photo.id} className={i === 0 ? 'is-first' : ''}>
          <b>{i + 1}</b>
          <div className="rg-pic">
            <img src={photo.src} alt={`The photo in place ${i + 1}`} />
          </div>
          <p>
            Score <strong>{photo.score}</strong> · {duelRecord(photo)}
          </p>
        </li>
      ))}
    </ol>
  )
}
