import { Tooltip } from 'radix-ui'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Toaster } from 'sonner'
import { ReactQueryProvider } from './ReactQueryProvider'
import { ThemeProvider } from './ThemeProvider'

interface AppProvidersProps {
  children: ReactNode
}

/** Saving / saved / failed notices for every change sent to the API (see mutationFeedback.ts). */
function FeedbackToaster() {
  const { i18n } = useTranslation()
  const rtl = i18n.dir() === 'rtl'
  return (
    <Toaster
      position={rtl ? 'bottom-left' : 'bottom-right'}
      dir={rtl ? 'rtl' : 'ltr'}
      richColors
      closeButton
      toastOptions={{ style: { fontFamily: 'inherit' } }}
    />
  )
}

/** Composes every app-wide provider in one place. Order: theme (outermost) → server state → UI. */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    // Light only until a dark theme is designed (docs/PLAN.md FE-2).
    <ThemeProvider defaultTheme="light">
      <ReactQueryProvider>
        <Tooltip.Provider delayDuration={300}>
          {children}
          <FeedbackToaster />
        </Tooltip.Provider>
      </ReactQueryProvider>
    </ThemeProvider>
  )
}
