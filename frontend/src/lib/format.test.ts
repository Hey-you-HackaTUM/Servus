import { describe, expect, it } from 'vitest'
import { formatFull, formatNumber, formatPercent, timeAgo } from './format'

describe('formatNumber', () => {
  it('writes numbers below 10,000 in full, rounded', () => {
    expect(formatNumber(0)).toBe('0')
    expect(formatNumber(0.4)).toBe('0')
    expect(formatNumber(1284)).toBe('1,284')
    expect(formatNumber(9999)).toBe('9,999')
    expect(formatNumber(-5)).toBe('-5')
  })

  it('rounds up to 10,000 without switching to the short form', () => {
    expect(formatNumber(9999.6)).toBe('10,000')
  })

  it('shortens from 10,000 on, with at most one decimal', () => {
    expect(formatNumber(10000)).toBe('10K')
    expect(formatNumber(12900)).toBe('12.9K')
    expect(formatNumber(12949)).toBe('12.9K')
    expect(formatNumber(1200000)).toBe('1.2M')
    expect(formatNumber(-12900)).toBe('-12.9K')
  })
})

describe('formatFull', () => {
  it('rounds and groups by thousands', () => {
    expect(formatFull(0)).toBe('0')
    expect(formatFull(1234.4)).toBe('1,234')
    expect(formatFull(1234.5)).toBe('1,235')
    expect(formatFull(48910)).toBe('48,910')
    expect(formatFull(-1.5)).toBe('-1')
  })
})

describe('formatPercent', () => {
  it('rounds the share to a whole percent', () => {
    expect(formatPercent(1, 4)).toBe('25 %')
    expect(formatPercent(1, 3)).toBe('33 %')
    expect(formatPercent(0, 5)).toBe('0 %')
    expect(formatPercent(5, 4)).toBe('125 %')
  })

  it('shows a dash when there is no whole', () => {
    expect(formatPercent(3, 0)).toBe('–')
    expect(formatPercent(3, -1)).toBe('–')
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

  it('counts hours after that, without switching to days', () => {
    expect(ago(3570)).toBe('1 h ago')
    expect(ago(5400)).toBe('2 h ago')
    expect(ago(86400)).toBe('24 h ago')
  })
})
