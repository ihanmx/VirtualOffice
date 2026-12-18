import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

/** Mock API in the browser (dev only, `VITE_API_MOCKS`). Unmocked requests go to the network. */
export const worker = setupWorker(...handlers)
