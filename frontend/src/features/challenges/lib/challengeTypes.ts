import type { IconName } from '../../../shared/lib/iconPaths'

/** What the pages say about a challenge type. Each type states it in src/challenge-types/<type>/type.ts. */
export type ChallengeTypeInfo = {
  label: string // "Check-in"
  icon: IconName
  blurb: string // what people do, in a few words
}

/** What was found in the folders of src/challenge-types, by the folder's name: that is the type's name in the API. */
export function byTypeName<Found>(files: Record<string, Found>): Record<string, Found> {
  return Object.fromEntries(Object.entries(files).map(([file, found]) => [file.split('/challenge-types/')[1].split('/')[0], found]))
}

/** Every challenge type these pages know. Nothing lists them: adding the folder with its type.ts is enough. */
export const CHALLENGE_TYPES: Record<string, ChallengeTypeInfo> = byTypeName(
  import.meta.glob<ChallengeTypeInfo>('../../../challenge-types/*/type.ts', { eager: true, import: 'default' }),
)

/** Label and icon of a type; a type these pages do not know yet goes by its name. */
export function typeInfo(type: string): ChallengeTypeInfo {
  return CHALLENGE_TYPES[type] ?? { label: type, icon: 'sparkle', blurb: '' }
}
