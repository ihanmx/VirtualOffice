import axios, { type AxiosInstance } from 'axios'
import { env } from '@/config/env'
import { responseService } from './responseService'
import { tokenService } from './tokenService'

/** Dispatched on `window` when the API answers 401/419. The auth module decides how to react. */
export const UNAUTHORIZED_EVENT = 'auth:unauthorized'

export function createAxiosInstance(): AxiosInstance {
  const instance = axios.create({
    baseURL: env.apiBaseUrl,
    timeout: env.apiTimeoutMs,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
  })

  instance.interceptors.request.use((config) => {
    const token = tokenService.getToken()
    if (token) config.headers.set('Authorization', `Bearer ${token}`)
    return config
  })

  instance.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      const apiError = responseService.toApiError(error)

      if (apiError.kind === 'unauthorized') {
        tokenService.clearToken()
        window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT))
      }

      return Promise.reject(apiError)
    },
  )

  return instance
}

export const axiosInstance = createAxiosInstance()
