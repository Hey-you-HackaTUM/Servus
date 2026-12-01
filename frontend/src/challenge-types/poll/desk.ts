import { createChallengeBodySettingsThreeOptionsMax, createChallengeBodySettingsThreeOptionsMin } from '../../api/generated/admin/admin.zod'
import type { PollResults, PollSettings } from '../../api/generated/model'
import type { ChallengeTypeDesk } from '../../features/desk/lib/deskTypes'
import { formatFull } from '../../shared/lib/format'
import { PollOptionsField } from './components/PollOptionsField'

const desk: ChallengeTypeDesk<PollSettings, PollResults> = {
  newSettings: { type: 'poll', options: [{ label: '' }, { label: '' }] },
  glance: (results) => `${formatFull(results.total)} votes`,
  Settings: PollOptionsField,
  problem: ({ options = [] }) => {
    if (options.length < createChallengeBodySettingsThreeOptionsMin || options.length > createChallengeBodySettingsThreeOptionsMax) {
      return `A poll needs ${createChallengeBodySettingsThreeOptionsMin} to ${createChallengeBodySettingsThreeOptionsMax} answers.`
    }
    return options.some((option) => option.label.trim() === '') ? 'Every answer of the poll needs a text.' : null
  },
}

export default desk
