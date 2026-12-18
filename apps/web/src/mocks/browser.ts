import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'
import { resetToday, startLiveSessionMinutesAgo } from './server/attendance/store'

/** Mock API in the browser (dev only, `VITE_API_MOCKS`). Unmocked requests go to the network. */
export const worker = setupWorker(...handlers)

/**
 * Dev helpers for testing attendance by hand (browser console), e.g.
 *   voMock.attendance.startSessionMinutesAgo(15)  // joining now → Late, 5 min counted
 *   voMock.attendance.reset()                      // forget today's events and corrections
 * They act on Mentorship HQ, where the live demo accounts are.
 */
declare global {
  interface Window {
    voMock?: {
      attendance: { startSessionMinutesAgo: (minutes: number) => void; reset: () => void }
    }
  }
}

window.voMock = {
  attendance: {
    startSessionMinutesAgo: (minutes) => startLiveSessionMinutesAgo('org-hq', minutes, Date.now()),
    reset: () => resetToday('org-hq', Date.now()),
  },
}
