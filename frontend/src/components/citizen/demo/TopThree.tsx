import type { MemeEntry } from '../../../domain/quest'
import { topRated } from '../../../lib/pictureVote'
import { Picture } from '../Picture'

type Props = { entries: MemeEntry[]; showCaptions?: boolean }

/** The three best-rated pictures so far. */
export function TopThree({ entries, showCaptions }: Props) {
  return (
    <div className="c-top3">
      <span className="c-note-label">This week so far</span>
      {topRated(entries, 3).map((e, i) => (
        <div key={e.id} className="c-rank">
          <span className="c-rank-no">{i + 1}</span>
          <Picture entry={e} small showCaption={showCaptions} />
        </div>
      ))}
    </div>
  )
}
