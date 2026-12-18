import { ApiError } from '@/services/api'
import type { AuthBanner } from '../types/auth.types'
import { AUTH_ERROR_CODES } from './auth.constants'
import { authContent } from './auth.content'

/** The message to show for a failed sign-in. One generic message for wrong phone or password
 * (SRS §4.1: never reveal whether a number is registered). */
export function signInBanner(error: unknown): AuthBanner {
  if (!(error instanceof ApiError)) {
    return { tone: 'error', message: authContent.fallback.unexpected }
  }
  if (error.code === AUTH_ERROR_CODES.companyPending) {
    return { tone: 'warning', message: error.message || authContent.fallback.companyPending }
  }
  if (error.code === AUTH_ERROR_CODES.companyRejected) {
    return { tone: 'error', message: error.message || authContent.fallback.companyRejected }
  }
  if (error.kind === 'validation') {
    return { tone: 'error', message: authContent.fallback.wrongCredentials }
  }
  if (error.kind === 'rate_limited' && error.retryAfterSeconds) {
    return {
      tone: 'error',
      message: authContent.fallback.tooManyAttempts(error.retryAfterSeconds),
    }
  }
  return { tone: 'error', message: error.message }
}
