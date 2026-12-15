import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios'
import { describe, expect, it } from 'vitest'
import { ApiError, responseService } from './responseService'

function response(data: unknown, status = 200): AxiosResponse<unknown> {
  return { data, status, statusText: '', headers: {}, config: { headers: new AxiosHeaders() } }
}

function axiosError(
  status: number,
  data: unknown,
  headers: Record<string, string> = {},
): AxiosError {
  const res = { ...response(data, status), headers }
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', undefined, undefined, res)
}

describe('responseService.unwrap', () => {
  it('unwraps the Laravel { data } envelope', () => {
    expect(responseService.unwrap(response({ data: { id: 1 } }))).toEqual({ id: 1 })
  })

  it('returns the raw body when there is no envelope', () => {
    expect(responseService.unwrap(response({ id: 1 }))).toEqual({ id: 1 })
  })

  it('returns items and meta for paginated lists', () => {
    const page = responseService.unwrapPaginated(response({ data: [1, 2], meta: { total: 2 } }))
    expect(page).toEqual({ items: [1, 2], meta: { total: 2 } })
  })
})

describe('responseService.toApiError', () => {
  it('maps 422 validation errors with field messages', () => {
    const error = responseService.toApiError(
      axiosError(422, { message: 'Invalid', errors: { phone: ['Phone is required'] } }),
    )
    expect(error).toBeInstanceOf(ApiError)
    expect(error.kind).toBe('validation')
    expect(error.fieldError('phone')).toBe('Phone is required')
  })

  it('maps 401 to unauthorized with a default message', () => {
    const error = responseService.toApiError(axiosError(401, {}))
    expect(error.kind).toBe('unauthorized')
    expect(error.message).toMatch(/session has expired/i)
  })

  it('reads Retry-After on 429', () => {
    const error = responseService.toApiError(axiosError(429, {}, { 'retry-after': '30' }))
    expect(error.kind).toBe('rate_limited')
    expect(error.retryAfterSeconds).toBe(30)
  })

  it('maps a missing response to a network error', () => {
    const error = responseService.toApiError(new AxiosError('Network Error', 'ERR_NETWORK'))
    expect(error.kind).toBe('network')
    expect(error.status).toBe(0)
  })
})
