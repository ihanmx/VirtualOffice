import { AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import { afterEach, describe, expect, it } from 'vitest'
import { cookieSession, tokenSession } from './sessionStrategy'
import { tokenService } from './tokenService'

const request = () => ({ headers: new AxiosHeaders() }) as InternalAxiosRequestConfig

describe('cookieSession', () => {
  it('sends cookies and the CSRF header, adds no Authorization header', () => {
    expect(cookieSession.axiosDefaults).toEqual({ withCredentials: true, withXSRFToken: true })
    const config = request()
    cookieSession.authorize(config)
    expect(config.headers.has('Authorization')).toBe(false)
  })
})

describe('tokenSession', () => {
  afterEach(() => tokenService.clearToken())

  it.each([[{ token: 'abc' }], [{ data: { token: 'abc' } }]])(
    'keeps the token from %j and sends it as Bearer',
    (body) => {
      tokenSession.afterSignIn(body)
      const config = request()
      tokenSession.authorize(config)
      expect(config.headers.get('Authorization')).toBe('Bearer abc')
    },
  )

  it('fails loudly when the sign-in response has no token', () => {
    expect(() => tokenSession.afterSignIn({})).toThrow(/no token/)
  })

  it('forgets the token on clear', () => {
    tokenSession.afterSignIn({ token: 'abc' })
    tokenSession.clear()
    expect(tokenService.hasToken()).toBe(false)
  })
})
