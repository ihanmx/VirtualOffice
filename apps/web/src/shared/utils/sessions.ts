import type { StatusTone } from '@/shared/components/molecules'
import type { SessionState } from '@/shared/types/schedule'

/** Badge colour per session state (labels: `session.state.<state>`). */
export const SESSION_STATE_TONES: Record<SessionState, StatusTone> = {
  done: 'success',
  next: 'info',
  today: 'info',
  upcoming: 'info',
}
