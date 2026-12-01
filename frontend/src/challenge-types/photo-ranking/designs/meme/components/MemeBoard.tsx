import type { PhotoRankingResults, PhotoResponse } from '../../../../../api/generated/model'
import { POLL_FAST_MS } from '../../../../../api/polling'
import { useNow } from '../../../../../shared/hooks/useNow'
import { formatFull } from '../../../../../shared/lib/format'
import { Headline } from '../../../../../shared/ui/Headline'
import { duelRecord } from '../../../lib/duelRecord'
import '../meme.css'

const PODIUM = 3 // places on the podium
const ROW_H = 108 // one row of the list next to it
const LIST_ROWS = 7 // places 4–10
const DUEL_MS = 60_000 // after this, a duel is no longer "just now"

// left to right on screen: 2nd · 1st · 3rd, like a real podium
const PODIUM_ORDER = [1, 0, 2] as const

// Width and height of each step (index = place - 1). The cards above use the same widths.
const STEPS = [
  { w: 420, h: 150 },
  { w: 320, h: 92 },
  { w: 320, h: 56 },
]
const CORNER = 18

/** The outline of a polygon with every corner rounded, outer and inner ones alike (inner ones as fillets). */
function roundedOutline(points: [number, number][], radius: number) {
  const n = points.length
  let d = ''
  points.forEach(([cx, cy], i) => {
    const [px, py] = points[(i + n - 1) % n]
    const [nx, ny] = points[(i + 1) % n]
    const lin = Math.hypot(cx - px, cy - py)
    const lout = Math.hypot(nx - cx, ny - cy)
    const r = Math.min(radius, lin / 2, lout / 2) // short edges get smaller corners
    const ax = cx + ((px - cx) / lin) * r
    const ay = cy + ((py - cy) / lin) * r
    const bx = cx + ((nx - cx) / lout) * r
    const by = cy + ((ny - cy) / lout) * r
    d += `${i ? 'L' : 'M'}${ax} ${ay} Q${cx} ${cy} ${bx} ${by} `
  })
  return `${d}Z`
}

// The podium as one shape: steps of 2nd, 1st and 3rd place side by side, standing on one baseline.
const PODIUM_W = PODIUM_ORDER.reduce<number>((sum, p) => sum + STEPS[p].w, 0)
const PODIUM_H = Math.max(...STEPS.map((s) => s.h))
const PODIUM_PATH = (() => {
  const top: [number, number][] = []
  let x = 0
  for (const p of PODIUM_ORDER) {
    const y = PODIUM_H - STEPS[p].h
    top.push([x, y], [x + STEPS[p].w, y])
    x += STEPS[p].w
  }
  return roundedOutline([...top, [PODIUM_W, PODIUM_H], [0, PODIUM_H]], CORNER)
})()


type Props = {
  title: string
  uploads: boolean // visitors may upload their own memes
  results: PhotoRankingResults
}

/** Meme leaderboard for the big screen: the top 3 on a podium, the rest chasing it in a list that re-sorts live. */
export function MemeBoard({ title, uploads, results }: Props) {
  const now = useNow(POLL_FAST_MS)
  const ranked = results.photos // best first, by the score people see
  const rankOf = new Map(ranked.map((meme, i) => [meme.id, i]))
  // by id: rows keep their DOM position when the ranking changes, so they glide instead of jumping
  const rows = [...ranked].sort((a, b) => a.id - b.id)
  // the meme that just won a duel gets a short mark
  const duel = results.lastDuel && now - Date.parse(results.lastDuel.at) < DUEL_MS ? results.lastDuel : null
  const justWon = (meme: PhotoResponse) => (duel && duel.winnerId === meme.id ? duel : null)
  const invitation = uploads ? 'Scan the code and upload your meme.' : 'Scan the code and vote.'

  if (ranked.length === 0)
    return (
      <div className="mb mb--empty">
        <section className="mb-stage">
          <header className="mb-head">
            <h1 className="sc-title">
              <Headline text={title} />
            </h1>
            <p className="sc-sub">The battle starts soon. {invitation}</p>
          </header>
        </section>
      </div>
    )

  return (
    <div className="mb">
      <section className="mb-stage">
        <header className="mb-head">
          <h1 className="sc-title">
            <Headline text={title} />
          </h1>
          <p className="sc-sub">
            <strong>{formatFull(results.votes)}</strong> votes · <strong>{formatFull(ranked.length)}</strong> memes · tap the funnier of two
          </p>
        </header>

        <div className="mb-podium">
          <svg className="mb-podium-shape" width={PODIUM_W} height={PODIUM_H} viewBox={`0 0 ${PODIUM_W} ${PODIUM_H}`} aria-hidden="true">
            <path d={PODIUM_PATH} />
          </svg>
          <ol className="mb-places" aria-label="Top 3">
            {PODIUM_ORDER.map((place) => {
              const meme = ranked[place]
              const up = meme && justWon(meme)
              return (
                <li key={place} className={`mb-place mb-place--${place + 1}`} style={{ width: STEPS[place].w }}>
                  {meme ? (
                    // keyed by meme: a new meme on this place pops in
                    <figure key={meme.id} className="mb-pic">
                      {place === 0 && <span className="mb-lead-tag">In the lead</span>}
                      {up && (
                        <span key={up.at} className="mb-up mb-up--pic" title="Just won a duel">
                          ▲
                        </span>
                      )}
                      <div className="mb-pic-img">
                        <img src={meme.src} alt={`The meme in place ${place + 1}`} />
                      </div>
                      <figcaption>
                        Score <strong>{meme.score}</strong> · {duelRecord(meme)}
                      </figcaption>
                    </figure>
                  ) : (
                    <div className="mb-pic mb-pic--free">{uploads ? 'Your meme?' : 'Still free'}</div>
                  )}
                  {/* the number sits on the podium shape drawn behind */}
                  <div className="mb-step" style={{ height: STEPS[place].h }} aria-label={`Place ${place + 1}`}>
                    {place + 1}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      <section className="mb-chase">
        <header>
          <h2>Chasing the podium</h2>
        </header>
        {ranked.length > PODIUM ? (
          <div className="mb-rows" style={{ height: ROW_H * LIST_ROWS }}>
            {rows.map((meme) => {
              const slot = (rankOf.get(meme.id) ?? 0) - PODIUM
              const up = justWon(meme)
              return (
                <div key={meme.id} className="mb-row" style={{ transform: `translateY(${slot * ROW_H}px)` }} aria-hidden={slot < 0 || slot >= LIST_ROWS}>
                  <span className="mb-rank">{slot + PODIUM + 1}</span>
                  <div className="mb-thumb">
                    <img src={meme.src} alt="" />
                  </div>
                  <div className="mb-bar" title={duelRecord(meme)}>
                    <i style={{ width: `${meme.score}%` }} />
                  </div>
                  <span className="mb-pct">
                    {meme.score}
                    <small>{duelRecord(meme)}</small>
                  </span>
                  {up && (
                    <span key={up.at} className="mb-up" title="Just won a duel">
                      ▲
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <p className="mb-chase-empty">More memes, more places. {invitation}</p>
        )}
      </section>
    </div>
  )
}
