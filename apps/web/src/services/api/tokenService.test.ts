import { describe, expect, it, vi } from 'vitest'
import { tokenService } from './tokenService'

describe('tokenService', () => {
  it('stores, notifies and clears the token', () => {
    const listener = vi.fn()
    const unsubscribe = tokenService.subscribe(listener)

    tokenService.setToken('abc')
    expect(tokenService.getToken()).toBe('abc')
    expect(window.localStorage.getItem('vo.auth.token')).toBe('abc')
    expect(listener).toHaveBeenLastCalledWith('abc')

    tokenService.clearToken()
    expect(tokenService.hasToken()).toBe(false)
    expect(listener).toHaveBeenLastCalledWith(null)

    unsubscribe()
  })
})
