export type SessionColor = 'purple' | 'blue' | 'teal' | 'pink' | 'amber'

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
}

/** A non-working block shown in gray (public holiday…). */
export interface CalendarClosure {
  id: string
  title: string
  daysOfWeek: number[]
  startTime: string
  endTime: string
}
