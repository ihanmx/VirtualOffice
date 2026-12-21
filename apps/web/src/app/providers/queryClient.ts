import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/services/api'
import { createMutationCache } from './mutationFeedback'

const MAX_RETRIES = 2

/** Retry only transient failures; never retry client errors (4xx) such as 401/403/422. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_RETRIES) return false
  if (error instanceof ApiError) {
    return error.kind === 'network' || error.kind === 'timeout' || error.kind === 'server'
  }
  return true
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: false,
      },
    },
  })
}
