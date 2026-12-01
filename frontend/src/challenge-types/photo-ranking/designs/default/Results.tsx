import type { PhotoRankingResults, PhotoRankingSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { RankingColumn } from '../../components/RankingColumn'
import { PHOTO_WORDING } from '../../lib/wording'

/** A photo ranking in a narrow column in the plain look. */
export default function PhotoRankingResultsColumn({ results }: DesignProps<PhotoRankingSettings, PhotoRankingResults>) {
  return <RankingColumn results={results} wording={PHOTO_WORDING} />
}
