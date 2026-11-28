import { formatFull } from '../../lib/format'
import type { Duel, ScreenMeme } from './useEventLive'

const ROW_H = 112
const VISIBLE_ROWS = 6

const winRate = (m: ScreenMeme) => (m.duels ? m.wins / m.duels : 0)

/** Meme leaderboard: the leader big, places 2–7 as a list that re-sorts live. */
export function MemeBoard({ memes, duel, votes }: { memes: ScreenMeme[]; duel: Duel | null; votes: number }) {
  const ranked = [...memes].sort((a, b) => b.rating - a.rating)
  const top = ranked[0]
  const rankOf = new Map(ranked.map((m, i) => [m.id, i]))
  const byId = new Map(memes.map((m) => [m.id, m]))
  // by id: rows keep their DOM position when the ranking changes
  const rows = [...memes].sort((a, b) => a.id.localeCompare(b.id))
  const winner = duel && byId.get(duel.winner)
  const loser = duel && byId.get(duel.loser)

  if (!top)
    return (
      <div className="mb">
        <section className="mb-lead">
          <span className="sc-kicker">Meme battle</span>
          <h1 className="sc-title">
            Meme of <em>hackaTUM</em>
          </h1>
          <p className="sc-sub">The battle starts soon. Scan the code and upload your meme.</p>
        </section>
      </div>
    )

  return (
    <div className="mb">
      <section className="mb-lead">
        <span className="sc-kicker">Meme battle</span>
        <h1 className="sc-title">
          Meme of <em>hackaTUM</em>
        </h1>
        <p className="sc-sub">
          <strong>{formatFull(votes)}</strong> votes so far · tap the funnier of two
        </p>

        <figure key={top.id} className="mb-top">
          <div className="mb-top-img">
            <img src={top.src} alt={top.title} />
          </div>
          <figcaption>
            <span className="mb-crown">1</span>
            <div>
              <strong>{top.title}</strong>
              <span className="mb-meta">
                won {Math.round(winRate(top) * 100)} % of {formatFull(top.duels)} duels
              </span>
            </div>
          </figcaption>
        </figure>
      </section>

      <section className="mb-board">
        <header>
          <h2>Leaderboard</h2>
          <span className="sc-live-tag">
            <i /> live
          </span>
        </header>
        <div className="mb-rows" style={{ height: ROW_H * VISIBLE_ROWS }}>
          {/* stable DOM order, position by rank: rows glide to their new place */}
          {rows.map((m) => {
            const rank = rankOf.get(m.id) ?? 0
            const rate = winRate(m)
            return (
              <div key={m.id} className="mb-row" style={{ transform: `translateY(${(rank - 1) * ROW_H}px)` }} aria-hidden={rank === 0 || rank > VISIBLE_ROWS}>
                <span className="mb-rank">{rank + 1}</span>
                <div className="mb-thumb">
                  <img src={m.src} alt="" />
                </div>
                <div className="mb-info">
                  <strong>{m.title}</strong>
                  <div className="mb-bar" title={`Won ${Math.round(rate * 100)} % of ${m.duels} duels`}>
                    <i style={{ width: `${rate * 100}%` }} />
                  </div>
                </div>
                <span className="mb-pct">
                  {Math.round(rate * 100)} %<small>won</small>
                </span>
                {duel && duel.winner === m.id && duel.rose > 0 && (
                  <span key={duel.at} className="mb-up">
                    ▲ {duel.rose}
                  </span>
                )}
              </div>
            )
          })}
        </div>
        {winner && loser && (
          <p key={duel.at} className="mb-ticker">
            <span>Just now</span>
            <em>
              “{winner.title}” beat “{loser.title}”
            </em>
          </p>
        )}
      </section>
    </div>
  )
}
