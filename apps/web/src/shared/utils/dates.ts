import { parse } from 'date-fns'

/** Weekday order of the work week starting Saturday (0 = Sunday … 6 = Saturday). */
export const WEEK_FROM_SATURDAY = [6, 0, 1, 2, 3, 4, 5] as const

/** Short localized weekday name, e.g. 6 → "Sat" / "السبت". */
export function weekdayShort(dayOfWeek: number, locale: string): string {
  // 4 Jan 2026 is a Sunday, so 4 + dayOfWeek lands on the wanted weekday.
  return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(
    new Date(2026, 0, 4 + dayOfWeek),
  )
}

/** Any fixed day: a clock time only needs a date to be formatted. */
const CLOCK_DAY = new Date(2000, 0, 1)

/** "18:00" → "6:00 PM" (localized). */
export function formatClock(hhmm: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(
    parse(hhmm, 'HH:mm', CLOCK_DAY),
  )
}

/** "18:00", "22:00" → "6:00 PM – 10:00 PM" (localized). */
export function formatClockRange(start: string, end: string, locale: string): string {
  return `${formatClock(start, locale)} – ${formatClock(end, locale)}`
}

/** ISO date → "22 Dec 2026" (localized). */
export function formatDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(iso))
}

const dateTimeFormat = (locale: string, timeZone?: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone })

/** ISO date → "22 Dec 2026, 6:00 PM" (localized; the browser's time zone unless given). */
export function formatDateTime(iso: string, locale: string, timeZone?: string): string {
  return dateTimeFormat(locale, timeZone).format(new Date(iso))
}

/** Two ISO dates → "22 Dec 2026, 6:00 – 10:00 PM" (localized; the day is repeated if it changes). */
export function formatDateTimeRange(
  start: string,
  end: string,
  locale: string,
  timeZone?: string,
): string {
  return dateTimeFormat(locale, timeZone).formatRange(new Date(start), new Date(end))
}
