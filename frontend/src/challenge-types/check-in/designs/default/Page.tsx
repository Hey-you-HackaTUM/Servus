import type { CheckInResults, CheckInSettings } from '../../../../api/generated/model'
import { ChallengeCard } from '../../../../features/challenges/components/ChallengeCard'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { formatFull } from '../../../../shared/lib/format'
import { CheckInFlow } from '../../components/CheckInFlow'

/** A check-in in the plain look: read what to do, tap once. */
export default function CheckInPage({ challenge, results }: DesignProps<CheckInSettings, CheckInResults>) {
  return (
    <ChallengeCard challenge={challenge}>
      <CheckInFlow
        slug={challenge.slug}
        total={results.total}
        counted="counted so far"
        action="Count me in"
        thanks={(total) => ({ title: `You are number ${formatFull(total)}`, text: 'Thanks for joining in!' })}
      />
    </ChallengeCard>
  )
}
