import type { PreferencesForm } from '@/shared/schema/preferences.schema'

/**
 * Form field → organization setting (`PATCH /orgs/{org}`, inside `settings`). Fields missing here
 * have no organization setting in the backend.
 */
const SETTINGS = {
  minAttendance: 'min_attendance_percent',
  trackIdle: 'idle_tracking',
  allowBreaks: 'breaks_allowed',
  latenessAlerts: 'mentor_lateness_alerts',
  recordingConsent: 'recording_consent_notice',
  twoFactorRequired: 'two_factor_required',
  recordingRetention: 'recording_retention_days',
  attendanceRetention: 'attendance_retention_days',
  aiTranscripts: 'ai_transcripts',
} as const satisfies Partial<Record<keyof PreferencesForm, string>>

/** The request body with only what changed, so settings nobody touched keep their value. */
export function changedPreferences(before: PreferencesForm | undefined, after: PreferencesForm) {
  const changed = (Object.keys(SETTINGS) as (keyof typeof SETTINGS)[]).filter(
    (name) => after[name] !== before?.[name],
  )
  return {
    ...(after.timeZone !== before?.timeZone && { timezone: after.timeZone }),
    ...(changed.length > 0 && {
      settings: Object.fromEntries(changed.map((name) => [SETTINGS[name], after[name]])),
    }),
  }
}
