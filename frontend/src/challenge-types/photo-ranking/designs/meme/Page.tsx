import type { PhotoRankingResults, PhotoRankingSettings } from '../../../../api/generated/model'
import { ChallengeCard } from '../../../../features/challenges/components/ChallengeCard'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { PhotoDuel } from '../../components/PhotoDuel'
import { MEME_WORDING } from './lib/wording'

/** The meme battle on the phone: this or that, and a way to upload a meme. */
export default function MemePage({ challenge, results }: DesignProps<PhotoRankingSettings, PhotoRankingResults>) {
  return (
    <ChallengeCard challenge={challenge} pill={{ label: 'Meme battle', icon: 'meme' }} instructionLast>
      <PhotoDuel slug={challenge.slug} photos={results.photos} uploads={challenge.settings.uploadsOpen ?? false} wording={MEME_WORDING} />
    </ChallengeCard>
  )
}
