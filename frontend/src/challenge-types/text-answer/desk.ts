import { deleteAnswer } from '../../api/generated/admin/admin'
import type { TextAnswerResults, TextAnswerSettings } from '../../api/generated/model'
import type { ChallengeTypeDesk } from '../../features/desk/lib/deskTypes'
import { formatFull } from '../../shared/lib/format'

const desk: ChallengeTypeDesk<TextAnswerSettings, TextAnswerResults> = {
  newSettings: { type: 'text-answer' },
  glance: (results) => `${formatFull(results.total)} answers shown`,
  deleteSubmission: (slug, id) => deleteAnswer(slug, id),
}

export default desk
