import type { ChallengeResponse, ChallengeSettings } from '../../../api/generated/model'

/** What the team can change about a challenge at any time. */
export type ChallengeDraft = {
  title: string
  instruction: string
  design: string
  settings: ChallengeSettings
}

export function draftOf(challenge: ChallengeResponse): ChallengeDraft {
  return { title: challenge.title, instruction: challenge.instruction, design: challenge.design, settings: challenge.settings }
}
