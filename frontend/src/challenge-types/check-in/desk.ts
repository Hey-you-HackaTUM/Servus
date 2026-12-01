import type { CheckInResults, CheckInSettings } from '../../api/generated/model'
import type { ChallengeTypeDesk } from '../../features/desk/lib/deskTypes'
import { formatFull } from '../../shared/lib/format'
import { UndoLatestCheckIn } from './components/UndoLatestCheckIn'

const desk: ChallengeTypeDesk<CheckInSettings, CheckInResults> = {
  newSettings: { type: 'check-in' },
  glance: (results) => `${formatFull(results.total)} check-ins`,
  Tools: UndoLatestCheckIn,
}

export default desk
