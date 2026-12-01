import type { CheckInResults, CheckInSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { CountHero } from '../../components/CountHero'
import { formatFull } from '../../../../shared/lib/format'
import { RecentHours } from '../../components/RecentHours'
import { perTap } from '../../lib/perTap'

/** A check-in's results in the plain look: the count and the last hours. */
export default function CheckInResultsColumn({ challenge, results }: DesignProps<CheckInSettings, CheckInResults>) {
  const { unit = '' } = challenge.settings
  const adds = perTap(challenge.settings)
  return (
    <>
      <CountHero label={unit ? `${unit} so far` : 'counted so far'} results={results} />
      {adds && (
        <p className="po-tap">
          One tap counts <strong>{adds}</strong> · {formatFull(results.checkIns)} taps so far
        </p>
      )}
      <RecentHours title="Per hour" results={results} unit={unit || 'counted'} />
    </>
  )
}
