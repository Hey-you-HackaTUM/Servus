import { describe, expect, it } from 'vitest'
import { ApiError } from './http'

describe('ApiError', () => {
  it('carries the reason the server gave, for the person using the page', () => {
    const error = new ApiError(404, 'Challenge not found')
    expect(error.detail).toBe('Challenge not found')
    expect(error.message).toBe('Challenge not found')
  })

  it('still has a message when the server gave no reason', () => {
    expect(new ApiError(500, '').message).toBe('Request failed: 500')
  })

  it('counts a 4xx answer as a clear no', () => {
    expect(new ApiError(404, '').refused).toBe(true)
    expect(new ApiError(409, '').refused).toBe(true)
  })

  it('does not count what may pass: no answer at all, a server error, too many requests', () => {
    expect(new ApiError(0, '').refused).toBe(false)
    expect(new ApiError(503, '').refused).toBe(false)
    expect(new ApiError(429, '').refused).toBe(false)
  })
})
