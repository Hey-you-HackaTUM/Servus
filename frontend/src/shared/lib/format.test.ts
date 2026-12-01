import { describe, expect, it } from 'vitest'
import { formatFull, timeAgo } from './format'

describe('formatFull', () => {
  it('rounds and groups by thousands', () => {
    expect(formatFull(0)).toBe('0')
    expect(formatFull(1234.4)).toBe('1,234')
    expect(formatFull(1234.5)).toBe('1,235')
    expect(formatFull(48910)).toBe('48,910')
    expect(formatFull(-1.5)).toBe('-1')
  })
})

describe('timeAgo', () => {
  const ago = (seconds: number) => timeAgo(0, seconds * 1000)

  it('says "just now" for the first 44 seconds and for times in the future', () => {
    expect(ago(0)).toBe('just now')
    expect(ago(44)).toBe('just now')
    expect(ago(44.4)).toBe('just now')
    expect(ago(-100)).toBe('just now')
  })

  it('counts minutes below an hour', () => {
    expect(ago(44.5)).toBe('1 min ago')
    expect(ago(45)).toBe('1 min ago')
    expect(ago(89)).toBe('1 min ago')
    expect(ago(90)).toBe('2 min ago')
    expect(ago(3569)).toBe('59 min ago')
  })

  it('counts hours for two days', () => {
    expect(ago(3570)).toBe('1 h ago')
    expect(ago(5400)).toBe('2 h ago')
    expect(ago(86400)).toBe('24 h ago')
    expect(ago(47 * 3600)).toBe('47 h ago')
  })

  it('counts days from the third day on', () => {
    expect(ago(48 * 3600)).toBe('2 d ago')
    expect(ago(70 * 3600)).toBe('3 d ago')
    expect(ago(30 * 86400)).toBe('30 d ago')
  })
})
