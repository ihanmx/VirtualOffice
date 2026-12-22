export type SessionColor = 'purple' | 'blue' | 'teal' | 'pink' | 'amber'

/** Where a session stands today: drives its badge (labels: `session.state.<state>`). */
export type SessionState = 'done' | 'next' | 'today' | 'upcoming'

/** One session on a day. Times are "HH:mm" in the organization time zone. */
export interface DaySession {
  id: string
  title: string
  start: string
  end: string
  place: string
  /** The session's office room, when it has one. */
  roomId?: string
  color: SessionColor
  state: SessionState
}

/** A weekly recurring session (FullCalendar recurring event fields). */
export interface WeeklySession {
  id: string
  title: string
  /** 0 = Sunday … 6 = Saturday. */
  daysOfWeek: number[]
  /** "HH:mm" in the organization timezone. */
  startTime: string
  endTime: string
  graceMin: number
  color: SessionColor
  /** Being saved (added, changed or ended): shown faded with "Saving…". */
  pending?: boolean
}

/** A non-working block shown in gray (public holiday…). */
export interface CalendarClosure {
  id: string
  title: string
  daysOfWeek: number[]
  startTime: string
  endTime: string
}
