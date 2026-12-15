import type { ReactNode } from 'react'
import { ReactQueryProvider } from './ReactQueryProvider'
import { ThemeProvider } from './ThemeProvider'

interface AppProvidersProps {
  children: ReactNode
}

/** Composes every app-wide provider in one place. Order: theme (outermost) → server state. */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    // Light only until a dark theme is designed (docs/PLAN.md FE-2).
    <ThemeProvider defaultTheme="light">
      <ReactQueryProvider>{children}</ReactQueryProvider>
    </ThemeProvider>
  )
}
