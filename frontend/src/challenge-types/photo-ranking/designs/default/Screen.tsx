import type { PhotoRankingResults, PhotoRankingSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { ScreenFrame } from '../../../../features/screen/components/ScreenFrame'
import { formatFull } from '../../../../shared/lib/format'
import { Headline } from '../../../../shared/ui/Headline'
import { RankingGrid } from '../../components/RankingGrid'

/** A photo ranking on the big screen in the plain look: the best photos in a grid. */
export default function PhotoRankingScreen({ challenge, results }: DesignProps<PhotoRankingSettings, PhotoRankingResults>) {
  return (
    <ScreenFrame challenge={challenge} join="Pick your favourite">
      <div className="rk">
        <header>
          <h1 className="sc-title">
            <Headline text={challenge.title} />
          </h1>
          <p className="sc-sub">
            <strong>{formatFull(results.votes)}</strong> votes · <strong>{formatFull(results.photos.length)}</strong> photos · tap the better of two
          </p>
        </header>
        {results.photos.length === 0 ? <p className="rk-empty">The ranking starts soon.</p> : <RankingGrid photos={results.photos} />}
      </div>
    </ScreenFrame>
  )
}
