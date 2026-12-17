import type { SessionColor } from '@/shared/types/schedule'

/** CSS colour of each session colour: calendar events, session bars… */
export const SESSION_COLORS: Record<SessionColor, string> = {
  purple: 'var(--vo-brand-gradient-from)',
  blue: 'var(--vo-brand-gradient-to)',
  teal: 'var(--vo-secondary-500)',
  pink: 'var(--vo-event-pink)',
  amber: 'var(--vo-event-amber)',
}
