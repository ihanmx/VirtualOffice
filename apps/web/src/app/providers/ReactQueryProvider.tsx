import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState, type ReactNode } from 'react'
import { env } from '@/config/env'
import { createQueryClient } from '@/lib/queryClient'

interface ReactQueryProviderProps {
  children: ReactNode
  /** Inject a client (tests). Defaults to the app-wide configuration. */
  client?: QueryClient
}

export function ReactQueryProvider({ children, client }: ReactQueryProviderProps) {
  const [queryClient] = useState(() => client ?? createQueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {env.isDev && <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />}
    </QueryClientProvider>
  )
}
