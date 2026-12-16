/** Weekday order of the work week starting Saturday (0 = Sunday … 6 = Saturday). */
export const WEEK_FROM_SATURDAY = [6, 0, 1, 2, 3, 4, 5] as const

/** Short localized weekday name, e.g. 6 → "Sat" / "السبت". */
export function weekdayShort(dayOfWeek: number, locale: string): string {
  // 4 Jan 2026 is a Sunday, so 4 + dayOfWeek lands on the wanted weekday.
  return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(
    new Date(2026, 0, 4 + dayOfWeek),
  )
}
