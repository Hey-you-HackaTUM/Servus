import { useGetMemeBoard } from '../../../api/generated/challenges/challenges'
import { POLL_FAST_MS } from '../../../api/polling'
import { formatFull } from '../../../shared/lib/format'
import { duelRecord, memeScore, rankMemes } from '../lib/memeScore'
import { LoadingNote } from '../../../shared/ui/LoadingNote'

const live = { query: { refetchInterval: POLL_FAST_MS } }

/** Same idea as the big screen: the top 3 on a podium, the rest chasing it. */
export function PhoneMemes() {
  const { data, isError } = useGetMemeBoard(live)
  if (!data) return <LoadingNote failed={isError} />
  const ranked = rankMemes(data.memes) // same order and score as the big screen
  const podium = ranked.slice(0, 3)
  const chase = ranked.slice(3, 10)
  return (
    <>
      <h1>
        Meme of <em>hackaTUM</em>
      </h1>
      <p>
        <strong>{formatFull(data.votes)}</strong> votes · <strong>{formatFull(data.memes.length)}</strong> memes
      </p>
      {data.memes.length === 0 && <p>The battle starts soon.</p>}
      {podium.length > 0 && (
        <ol className="po-podium" aria-label="Top 3">
          {podium.map((m, i) => {
            return (
              <li key={m.id} className={`po-place po-place--${i + 1}`}>
                <div className="po-pic">
                  <img src={m.src} alt={`The meme in place ${i + 1}`} loading="lazy" />
                </div>
                <p className="po-step">
                  <b>{i + 1}</b>
                  <span>
                    <strong>Score {memeScore(m)}</strong>
                    <small>{duelRecord(m)}</small>
                  </span>
                </p>
              </li>
            )
          })}
        </ol>
      )}
      {chase.length > 0 && (
        <ol className="po-chase" aria-label="Chasing the podium">
          {chase.map((m, i) => {
            return (
              <li key={m.id}>
                <b>{i + 4}</b>
                <img src={m.src} alt="" loading="lazy" />
                <span className="po-bar">
                  <i style={{ width: `${memeScore(m)}%` }} />
                </span>
                <span className="po-pct">{memeScore(m)}</span>
              </li>
            )
          })}
        </ol>
      )}
    </>
  )
}
