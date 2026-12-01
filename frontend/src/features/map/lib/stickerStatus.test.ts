import { describe, expect, it } from 'vitest'
import type { ChallengeResponse, StickerResponse } from '../../../api/generated/model'
import { stickerStatus } from './stickerStatus'

const sticker = (active: boolean) => ({ active }) as StickerResponse
const challenge = (status: ChallengeResponse['status']) => ({ status }) as ChallengeResponse

describe('stickerStatus', () => {
  it('is live when neither the sticker nor its challenge is paused', () => {
    expect(stickerStatus(sticker(true), challenge('LIVE'))).toEqual({ working: true, label: 'Live' })
  })

  it('says which of the two is paused, the sticker first', () => {
    expect(stickerStatus(sticker(true), challenge('PAUSED'))).toEqual({ working: false, label: 'Challenge paused' })
    expect(stickerStatus(sticker(false), challenge('LIVE'))).toEqual({ working: false, label: 'Sticker paused' })
    expect(stickerStatus(sticker(false), challenge('PAUSED'))).toEqual({ working: false, label: 'Sticker paused' })
  })

  it('does not call a sticker live whose challenge is not in the list', () => {
    expect(stickerStatus(sticker(true), undefined).working).toBe(false)
  })
})
