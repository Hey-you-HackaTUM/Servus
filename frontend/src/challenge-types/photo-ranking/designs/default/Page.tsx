import type { PhotoRankingResults, PhotoRankingSettings } from '../../../../api/generated/model'
import { ChallengeCard } from '../../../../features/challenges/components/ChallengeCard'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { PhotoDuel } from '../../components/PhotoDuel'
import { PHOTO_WORDING } from '../../lib/wording'

/** A photo ranking in the plain look: two pictures, tap the better one. */
export default function PhotoRankingPage({ challenge, results }: DesignProps<PhotoRankingSettings, PhotoRankingResults>) {
  return (
    <ChallengeCard challenge={challenge} instructionLast>
      <PhotoDuel slug={challenge.slug} photos={results.photos} uploads={challenge.settings.uploadsOpen ?? false} wording={PHOTO_WORDING} />
    </ChallengeCard>
  )
}
