import { z } from 'zod'

/** Whole number in [min, max]; an empty number input arrives as NaN and fails too. */
const wholeNumber = (min: number, max: number, error: string) =>
  z.number({ error }).int({ error }).min(min, { error }).max(max, { error })

/** Days to keep data; `null` when the organization has not set it. The API has the final say. */
const retentionDays = (min: number, error: string) =>
  z.number({ error }).int({ error }).min(min, { error }).nullable()

/** Organization preferences. Messages are i18n keys. */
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
  twoFactorRequired: z.boolean(),
  recordingRetention: retentionDays(1, 'preferences.errors.recordingRetention'),
  attendanceRetention: retentionDays(30, 'preferences.errors.attendanceRetention'),
  aiTranscripts: z.boolean(),
})

export type PreferencesForm = z.infer<typeof preferencesSchema>

export const RETENTION_FIELDS = ['recordingRetention', 'attendanceRetention'] as const

/** The retention periods that would delete data kept until now: shorter, or set for the first time. */
export function shorterRetention(before: PreferencesForm, after: PreferencesForm) {
  return RETENTION_FIELDS.flatMap((name) => {
    const days = after[name]
    return days !== null && days < (before[name] ?? Infinity) ? [{ name, days }] : []
  })
}
