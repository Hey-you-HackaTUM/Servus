import { deletePhoto } from '../../api/generated/admin/admin'
import type { PhotoRankingResults, PhotoRankingSettings } from '../../api/generated/model'
import type { ChallengeTypeDesk } from '../../features/desk/lib/deskTypes'
import { formatFull } from '../../shared/lib/format'
import { PhotoManager } from './components/PhotoManager'
import { UploadsField } from './components/UploadsField'

const desk: ChallengeTypeDesk<PhotoRankingSettings, PhotoRankingResults> = {
  newSettings: { type: 'photo-ranking', uploadsOpen: true },
  glance: (results) => `${formatFull(results.votes)} votes · ${formatFull(results.photos.length)} photos in the ranking`,
  Settings: UploadsField,
  Tools: PhotoManager,
  deleteSubmission: (slug, id) => deletePhoto(slug, id),
}

export default desk
