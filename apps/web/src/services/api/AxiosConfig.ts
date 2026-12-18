import axios, { type AxiosInstance } from 'axios'
import { env } from '@/config/env'
import { ORGANIZATION_HEADER, organizationContext } from './organizationContext'
import { responseService } from './responseService'
import { sessionStrategy, type SessionStrategy } from './sessionStrategy'

/** Dispatched on `window` when the API answers 401/419. The auth module decides how to react. */
export const UNAUTHORIZED_EVENT = 'auth:unauthorized'

export function createAxiosInstance(strategy: SessionStrategy = sessionStrategy): AxiosInstance {
  const instance = axios.create({
    baseURL: env.apiBaseUrl,
    timeout: env.apiTimeoutMs,
    ...strategy.axiosDefaults,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
  })

  instance.interceptors.request.use((config) => {
    strategy.authorize(config)
    const organizationId = organizationContext.get()
    if (organizationId) config.headers.set(ORGANIZATION_HEADER, organizationId)
    return config
  })

  instance.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      const apiError = responseService.toApiError(error)

      if (apiError.kind === 'unauthorized') {
        strategy.clear()
        window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT))
      }

      return Promise.reject(apiError)
    },
  )

  return instance
}

export const axiosInstance = createAxiosInstance()
