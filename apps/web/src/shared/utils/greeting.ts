/** i18n key for "Good morning / afternoon / evening" based on the local hour. */
export function greetingKey(date = new Date()): string {
  const hour = date.getHours()
  if (hour < 12) return 'common.greeting.morning'
  if (hour < 18) return 'common.greeting.afternoon'
  return 'common.greeting.evening'
}

/** Localized long date, e.g. "Tuesday, December 1, 2026". */
export function formatLongDate(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}
