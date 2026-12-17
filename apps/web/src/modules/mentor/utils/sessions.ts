import type { StatusTone } from '@/shared/components/molecules'
import type { SessionState } from '../types/mentor.types'

/** Badge colour per session state (labels: `mentor.sessionState.<state>`). */
export const SESSION_STATE_TONES: Record<SessionState, StatusTone> = {
  done: 'success',
  next: 'info',
  today: 'info',
  upcoming: 'info',
}
