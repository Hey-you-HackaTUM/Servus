import type { ComponentType } from 'react'
import type { ChallengeResults, ChallengeSettings } from '../../../api/generated/model'
import { byTypeName } from '../../challenges/lib/challengeTypes'
import type { ChallengeOf } from '../../challenges/lib/design'

/**
 * What the quest desk needs from a challenge type beyond its label. Each type states it in
 * src/challenge-types/<type>/desk.ts, with its own settings and results in place of the general ones.
 */
export type ChallengeTypeDesk<Settings extends ChallengeSettings = ChallengeSettings, Results extends ChallengeResults = ChallengeResults> = {
  /** The settings a new challenge of this type starts with. */
  newSettings: Settings
  /** The results in one line: "46 check-ins". The settings say what the numbers count, where a type has a unit. */
  glance: (results: Results, settings: Settings) => string
  /** The fields of the type's own settings in the challenge form. Left out for a type without settings. */
  Settings?: ComponentType<{ settings: Settings; onChange: (settings: Settings) => void }>
  /** Why these settings cannot be saved, in words for the team; null if they can. Left out if nothing can be wrong. */
  problem?: (settings: Settings) => string | null
  /** What the team can do in a challenge of this type beyond the form: manage the photos, take back a tap. */
  Tools?: ComponentType<{ challenge: ChallengeOf<Settings> }>
  /** For a type whose submissions are reviewed: how one is deleted for good. Left out for a type that takes none. */
  deleteSubmission?: (slug: string, id: number) => Promise<void>
}

/** The desk's part of every challenge type. Nothing lists them: adding the folder with its desk.ts is enough. */
export const DESK_TYPES: Record<string, ChallengeTypeDesk> = byTypeName(
  import.meta.glob<ChallengeTypeDesk>('../../../challenge-types/*/desk.ts', { eager: true, import: 'default' }),
)
