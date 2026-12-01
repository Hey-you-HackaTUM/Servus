import type { PhotoRankingResults, PhotoRankingSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { ScreenFrame } from '../../../../features/screen/components/ScreenFrame'
import { MemeBoard } from './components/MemeBoard'

/** The meme battle on the big screen: the podium and the places chasing it. */
export default function MemeScreen({ challenge, results }: DesignProps<PhotoRankingSettings, PhotoRankingResults>) {
  return (
    <ScreenFrame challenge={challenge} look="yellow" join="Vote for the funniest meme">
      <MemeBoard title={challenge.title} uploads={challenge.settings.uploadsOpen ?? false} results={results} />
    </ScreenFrame>
  )
}
