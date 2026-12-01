import { createChallengeBodySettingsOneAmountMax, createChallengeBodySettingsOneAmountMin } from '../../api/generated/admin/admin.zod'
import type { CheckInResults, CheckInSettings } from '../../api/generated/model'
import type { ChallengeTypeDesk } from '../../features/desk/lib/deskTypes'
import { formatFull } from '../../shared/lib/format'
import { AmountFields } from './components/AmountFields'
import { UndoLatestCheckIn } from './components/UndoLatestCheckIn'

const desk: ChallengeTypeDesk<CheckInSettings, CheckInResults> = {
  newSettings: { type: 'check-in', amount: 1, unit: '' },
  // "1,248 steps in 52 check-ins"; where every tap counted one, the two numbers are the same and one is enough
  glance: ({ total, checkIns }, { unit }) =>
    total === checkIns ? `${formatFull(checkIns)} check-ins` : `${formatFull(total)} ${unit || 'counted'} in ${formatFull(checkIns)} check-ins`,
  Settings: AmountFields,
  problem: ({ amount = 1 }) =>
    Number.isInteger(amount) && amount >= createChallengeBodySettingsOneAmountMin && amount <= createChallengeBodySettingsOneAmountMax
      ? null
      : `One tap counts a whole number from ${formatFull(createChallengeBodySettingsOneAmountMin)} to ${formatFull(createChallengeBodySettingsOneAmountMax)}.`,
  Tools: UndoLatestCheckIn,
}

export default desk
