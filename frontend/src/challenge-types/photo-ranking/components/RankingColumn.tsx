import type { PhotoRankingResults } from '../../../api/generated/model'
import { formatFull } from '../../../shared/lib/format'
import { duelRecord } from '../lib/duelRecord'
import type { PhotoWording } from '../lib/wording'
import '../photo-ranking.css'

const PODIUM = 3
const CHASE = 7 // places 4–10

/** The ranking in a narrow column: the top 3 as cards, the next places chasing them. */
export function RankingColumn({ results, wording }: { results: PhotoRankingResults; wording: PhotoWording }) {
  const podium = results.photos.slice(0, PODIUM)
  const chase = results.photos.slice(PODIUM, PODIUM + CHASE)
  return (
    <>
      <p>
        <strong>{formatFull(results.votes)}</strong> votes · <strong>{formatFull(results.photos.length)}</strong> {wording.many}
      </p>
      {results.photos.length === 0 && <p>The {wording.contest} starts soon.</p>}
      {podium.length > 0 && (
        <ol className="po-podium" aria-label="Top 3">
          {podium.map((photo, i) => (
            <li key={photo.id} className={`po-place po-place--${i + 1}`}>
              <div className="po-pic">
                <img src={photo.src} alt={`The ${wording.one} in place ${i + 1}`} loading="lazy" />
              </div>
              <p className="po-step">
                <b>{i + 1}</b>
                <span>
                  <strong>Score {photo.score}</strong>
                  <small>{duelRecord(photo)}</small>
                </span>
              </p>
            </li>
          ))}
        </ol>
      )}
      {chase.length > 0 && (
        <ol className="po-chase" aria-label="The next places">
          {chase.map((photo, i) => (
            <li key={photo.id}>
              <b>{i + PODIUM + 1}</b>
              <img src={photo.src} alt="" loading="lazy" />
              <span className="po-bar">
                <i style={{ width: `${photo.score}%` }} />
              </span>
              <span className="po-pct">{photo.score}</span>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
