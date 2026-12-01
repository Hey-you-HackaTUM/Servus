import type { CheckInSettings } from '../../../api/generated/model'
import { formatFull } from '../../../shared/lib/format'

/**
 * What one tap adds, as people read it: "+24 steps" for a staircase with 24 steps.
 * Null when a tap simply counts one, which needs no saying.
 */
export function perTap({ amount = 1, unit = '' }: CheckInSettings): string | null {
  return amount > 1 ? `+${formatFull(amount)}${unit ? ` ${unit}` : ''}` : null
}
