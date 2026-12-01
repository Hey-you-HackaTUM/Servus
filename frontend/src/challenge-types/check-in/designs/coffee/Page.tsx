import type { CheckInResults, CheckInSettings } from '../../../../api/generated/model'
import { ChallengeCard } from '../../../../features/challenges/components/ChallengeCard'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { formatFull } from '../../../../shared/lib/format'
import { Icon } from '../../../../shared/ui/Icon'
import { CheckInFlow } from '../../components/CheckInFlow'
import { coffeeFacts } from './lib/coffeeFacts'

/** The coffee counter on the phone: one tap counts a coffee. */
export default function CoffeePage({ challenge, results }: DesignProps<CheckInSettings, CheckInResults>) {
  return (
    <ChallengeCard challenge={challenge}>
      <CheckInFlow
        slug={challenge.slug}
        total={results.total}
        counted="coffees counted so far"
        action={
          <>
            <Icon name="coffee" size={18} /> Count my coffee
          </>
        }
        thanks={({ total }) => ({
          title: `Coffee #${formatFull(total)}`,
          text: `That makes ${coffeeFacts(total).litres.toFixed(1)} Maß of coffee. Have a glass of water too.`,
        })}
      />
    </ChallengeCard>
  )
}
