import { describe, expect, it } from 'vitest'
import { barStart, newestBars, sinceLabel, thisHour } from './hourBars'

const SINCE = '2026-11-27T17:00:00Z'
const at = (iso: string) => Date.parse(iso)

describe('barStart', () => {
  it('puts one bar on every hour from the start', () => {
    expect(barStart(SINCE, 0).toISOString()).toBe('2026-11-27T17:00:00.000Z')
    expect(barStart(SINCE, 10).toISOString()).toBe('2026-11-28T03:00:00.000Z')
  })
})

describe('thisHour', () => {
  const chart = { since: SINCE, hours: [4, 0, 7] } // the last bar runs from 19:00 to 20:00

  it('is the last bar while its hour is running', () => {
    expect(thisHour(chart, at('2026-11-27T19:30:00Z'))).toBe(7)
  })

  it('is nothing once the chart has ended, because the challenge is over', () => {
    expect(thisHour(chart, at('2026-11-27T20:00:00Z'))).toBeNull()
    expect(thisHour(chart, at('2026-12-01T09:00:00Z'))).toBeNull()
  })
})

describe('newestBars', () => {
  it('keeps the newest bars and moves the start along', () => {
    expect(newestBars({ since: SINCE, hours: [1, 2, 3, 4, 5] }, 2)).toEqual({ since: '2026-11-27T20:00:00.000Z', hours: [4, 5] })
  })

  it('keeps a short chart as it is', () => {
    expect(newestBars({ since: SINCE, hours: [1, 2] }, 48)).toEqual({ since: '2026-11-27T17:00:00.000Z', hours: [1, 2] })
  })
})

describe('sinceLabel', () => {
  it('names the weekday and time of a recent start', () => {
    expect(sinceLabel(SINCE, at('2026-11-29T10:00:00Z'), 'Europe/Berlin')).toBe('Friday 18:00')
  })

  it('names the date of a start that is more than six days back', () => {
    expect(sinceLabel(SINCE, at('2026-12-24T10:00:00Z'), 'Europe/Berlin')).toBe('27 Nov 2026')
  })
})
