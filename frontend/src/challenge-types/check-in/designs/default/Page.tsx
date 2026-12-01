import type { CheckInResults, CheckInSettings } from '../../../../api/generated/model'
import { ChallengeCard } from '../../../../features/challenges/components/ChallengeCard'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { formatFull } from '../../../../shared/lib/format'
import { CheckInFlow } from '../../components/CheckInFlow'
import { perTap } from '../../lib/perTap'

/** A check-in in the plain look: read what to do, tap once. */
export default function CheckInPage({ challenge, results }: DesignProps<CheckInSettings, CheckInResults>) {
  const { unit = '' } = challenge.settings
  const adds = perTap(challenge.settings) // "+24 steps" where a tap counts more than one
  return (
    <ChallengeCard challenge={challenge}>
      <CheckInFlow
        slug={challenge.slug}
        total={results.total}
        counted={unit ? `${unit} counted so far` : 'counted so far'}
        action={adds ? `Count me in: ${adds}` : 'Count me in'}
        thanks={({ total, checkIns }) =>
          adds
            ? { title: adds, text: `That makes ${formatFull(total)}${unit ? ` ${unit}` : ''} together. Thanks for joining in!` }
            : { title: `You are number ${formatFull(checkIns)}`, text: 'Thanks for joining in!' }
        }
      />
    </ChallengeCard>
  )
}
