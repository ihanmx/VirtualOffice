/** "Africa/Cairo" → "UTC+2" (current offset, so it follows daylight saving). */
export function utcOffset(timeZone: string, date = new Date()): string {
  const part = new Intl.DateTimeFormat('en', { timeZone, timeZoneName: 'shortOffset' })
    .formatToParts(date)
    .find((p) => p.type === 'timeZoneName')?.value
  return (part ?? 'GMT').replace('GMT', 'UTC')
}

/** Every IANA time zone the browser knows, labelled "Africa/Cairo (UTC+2)". */
export function timeZoneOptions(date = new Date()): { value: string; label: string }[] {
  return Intl.supportedValuesOf('timeZone').map((zone) => ({
    value: zone,
    label: `${zone} (${utcOffset(zone, date)})`,
  }))
}
