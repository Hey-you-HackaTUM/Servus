import type { CheckInResults, CheckInSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { CountHero } from '../../components/CountHero'
import { RecentHours } from '../../components/RecentHours'

/** A check-in's results in the plain look: the count and the last hours. */
export default function CheckInResultsColumn({ results }: DesignProps<CheckInSettings, CheckInResults>) {
  return (
    <>
      <CountHero label="counted so far" results={results} />
      <RecentHours title="Per hour" results={results} unit="check-ins" />
    </>
  )
}
