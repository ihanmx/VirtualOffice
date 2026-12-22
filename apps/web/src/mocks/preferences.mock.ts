import type { PreferencesForm } from '@/shared/schema/preferences.schema'

// TODO(api): GET /org/preferences — replace with the organization's saved settings.
export const orgPreferences: PreferencesForm = {
  timeZone: 'Africa/Cairo',
  gracePeriod: 10,
  heartbeat: 30,
  minAttendance: 80,
  trackIdle: true,
  allowBreaks: true,
  latenessAlerts: false,
  recordingConsent: true,
  dailySummary: true,
  twoFactorRequired: false,
  recordingRetention: 90,
  attendanceRetention: 365,
  aiTranscripts: false,
}

/** Daily email summary: send time (HH:mm, org time zone) and recipient count. */
export const dailySummary = { time: '08:00', recipients: 3 }
