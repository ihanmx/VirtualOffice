import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/App'
import { env } from '@/config/env'
import '@/config/i18n'
import '@/styles/globals.css'

/** Start the mock API before the first request (dev). Loaded lazily, so it is never in production. */
async function enableApiMocks(): Promise<void> {
  if (!env.apiMocks) return
  try {
    const { worker } = await import('@/mocks/browser')
    await worker.start({ onUnhandledFrame: 'bypass', quiet: true })
  } catch (error) {
    // Never block the app on the mocks: requests then go to the real API URL.
    console.error('[mocks] The mock API could not start.', error)
  }
}

const root = document.getElementById('root')
if (!root) throw new Error('Root element #root not found')

void enableApiMocks().then(() => {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
