import type { ChallengeResponse, StickerResponse } from '../../../api/generated/model'

export type StickerStatus = {
  working: boolean // scanning it leads to its challenge right now
  label: string // in a word or two: "Live", or what stands in the way
}

/** Whether scanning a sticker leads somewhere right now. A sticker can be paused by itself, or its challenge is. */
export function stickerStatus(sticker: StickerResponse, challenge: ChallengeResponse | undefined): StickerStatus {
  if (!sticker.active) return { working: false, label: 'Sticker paused' }
  if (challenge?.status !== 'LIVE') return { working: false, label: 'Challenge paused' }
  return { working: true, label: 'Live' }
}
