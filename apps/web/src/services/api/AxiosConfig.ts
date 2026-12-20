import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'
import { env } from '@/config/env'
import { responseService } from './responseService'
import { sessionStrategy, type SessionStrategy } from './sessionStrategy'

/** Dispatched on `window` when the API answers 401/419. The auth module decides how to react. */
export const UNAUTHORIZED_EVENT = 'auth:unauthorized'

type RetriableConfig = InternalAxiosRequestConfig & { _csrfRetried?: boolean }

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
    return config
  })

  instance.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      // 419 = the CSRF token expired: get a new one and retry once (backend API guide).
      const config = (error as AxiosError).config as RetriableConfig | undefined
      if (axios.isAxiosError(error) && error.response?.status === 419 && config) {
        if (!config._csrfRetried) {
          config._csrfRetried = true
          await strategy.prepareSignIn()
          return instance(config)
        }
      }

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
