/**
 * MOCK BACKEND — time-zone helpers. The server stores UTC and evaluates schedules in the
 * organization's time zone (SRS §5.3).
 */

/** "YYYY-MM-DD" of `at` in `timeZone`. */
export function localDate(at: number, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(at)
}

/** UTC offset of `timeZone` on `date`, e.g. "+03:00". */
function utcOffset(date: string, timeZone: string): string {
  const name = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' })
    .formatToParts(new Date(`${date}T12:00:00Z`))
    .find((part) => part.type === 'timeZoneName')?.value
  const offset = name?.replace('GMT', '') ?? ''
  return offset === '' ? '+00:00' : offset
}

/** Epoch ms of a local wall-clock time ("18:00") on `date` in `timeZone`. */
export function zonedTime(date: string, hhmm: string, timeZone: string): number {
  return Date.parse(`${date}T${hhmm}:00${utcOffset(date, timeZone)}`)
}

/** "6:07 PM" → "18:07" (the seed data is written like the designs). */
export function to24h(clock: string): string {
  const match = clock.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!match) throw new Error(`Bad clock time: ${clock}`)
  const [, h, m, meridiem] = match
  const hours = (Number(h) % 12) + (meridiem!.toUpperCase() === 'PM' ? 12 : 0)
  return `${String(hours).padStart(2, '0')}:${m}`
}
