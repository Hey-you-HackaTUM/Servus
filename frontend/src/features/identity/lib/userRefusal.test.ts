import { describe, expect, it } from 'vitest'
import { ApiError } from '../../../api/http'
import { userRefusal } from './userRefusal'

describe('userRefusal', () => {
  it('passes on what the server says about the last admin', () => {
    const said = 'This is the last admin; someone has to be able to manage the users'
    expect(userRefusal(new ApiError(400, said))).toBe(said)
  })

  it('says what to do instead when the e-mail address is taken', () => {
    const text = userRefusal(new ApiError(409, 'Someone with this e-mail address exists already'))
    expect(text).toContain('Someone with this e-mail address exists already')
    expect(text).toContain('give it back there')
  })

  it('names the fields the server found wrong', () => {
    expect(userRefusal(new ApiError(400, 'password: size must be between 10 and 200'))).toBe('password: size must be between 10 and 200')
  })

  it('passes on what the server says about a role that is not enough', () => {
    expect(userRefusal(new ApiError(403, 'Your role does not allow this'))).toBe('Your role does not allow this')
  })

  it('has words of its own where the server has none', () => {
    expect(userRefusal(new ApiError(0, ''))).toContain('try again')
    expect(userRefusal(new ApiError(500, ''))).toBe('That didn’t work. Please try again.')
  })
})
