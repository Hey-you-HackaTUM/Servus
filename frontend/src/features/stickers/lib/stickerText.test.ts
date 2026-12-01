import { describe, expect, it } from 'vitest'
import type { StickerResponse } from '../../../api/generated/model'
import { scanCount, shortAddress } from './stickerText'

describe('shortAddress', () => {
  const sticker = (url: string) => ({ url }) as StickerResponse

  it('leaves out the scheme and keeps the rest as it is', () => {
    expect(shortAddress(sticker('https://example.org/s/K7QP2'))).toBe('example.org/s/K7QP2')
    expect(shortAddress(sticker('http://localhost:8210/s/coffee'))).toBe('localhost:8210/s/coffee')
  })
})

describe('scanCount', () => {
  it('tells one scan from several', () => {
    expect(scanCount(0)).toBe('0 scans')
    expect(scanCount(1)).toBe('1 scan')
    expect(scanCount(1284)).toBe('1,284 scans')
  })
})
