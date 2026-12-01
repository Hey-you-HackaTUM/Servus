import type { CheckInResults, CheckInSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { ScreenFrame } from '../../../../features/screen/components/ScreenFrame'
import { CoffeeCounter } from './components/CoffeeCounter'

/** The coffee counter on the big screen. */
export default function CoffeeScreen({ challenge, results }: DesignProps<CheckInSettings, CheckInResults>) {
  return (
    <ScreenFrame challenge={challenge} look="band" join="Got a coffee? Count it">
      <CoffeeCounter results={results} />
    </ScreenFrame>
  )
}
