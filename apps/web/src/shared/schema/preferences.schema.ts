import { z } from 'zod'

/** Whole number in [min, max]; an empty number input arrives as NaN and fails too. */
const wholeNumber = (min: number, max: number, error: string) =>
  z.number({ error }).int({ error }).min(min, { error }).max(max, { error })

/** Organization preferences (UI only). Messages are i18n keys. */
export const preferencesSchema = z.object({
  timeZone: z.string().min(1, { error: 'preferences.errors.timeZone' }),
  gracePeriod: wholeNumber(0, 60, 'preferences.errors.gracePeriod'),
  heartbeat: wholeNumber(10, 300, 'preferences.errors.heartbeat'),
  minAttendance: wholeNumber(1, 100, 'preferences.errors.minAttendance'),
  trackIdle: z.boolean(),
  allowBreaks: z.boolean(),
  latenessAlerts: z.boolean(),
  recordingConsent: z.boolean(),
  dailySummary: z.boolean(),
})

export type PreferencesForm = z.infer<typeof preferencesSchema>
