import { Tooltip } from 'radix-ui'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Toaster } from 'sonner'
import { useTheme } from '@/shared/hooks/useTheme'
import { ReactQueryProvider } from './ReactQueryProvider'
import { ThemeProvider } from './ThemeProvider'

interface AppProvidersProps {
  children: ReactNode
}

/** Saving / saved / failed notices for every change sent to the API (see mutationFeedback.ts). */
function FeedbackToaster() {
  const { i18n } = useTranslation()
  const rtl = i18n.dir() === 'rtl'
  const { resolvedTheme } = useTheme()
  return (
    <Toaster
      theme={resolvedTheme}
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
    // Light by default (the designs); the moon button switches to dark (styles/tokens/theme.css).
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
