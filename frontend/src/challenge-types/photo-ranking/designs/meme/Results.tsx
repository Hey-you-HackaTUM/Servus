import type { PhotoRankingResults, PhotoRankingSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { RankingColumn } from '../../components/RankingColumn'
import { MEME_WORDING } from './lib/wording'

/** The meme battle in a narrow column: the same podium as on the big screen. */
export default function MemeResults({ results }: DesignProps<PhotoRankingSettings, PhotoRankingResults>) {
  return <RankingColumn results={results} wording={MEME_WORDING} />
}
