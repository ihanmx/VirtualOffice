import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'
import type { PreferencesForm } from '@/shared/schema/preferences.schema'
import { organizationKeys, useOrganizationDetails } from './useOrganizationDetails'
import { useSession } from './useSession'

const reportSettingsSchema = z.object({ send_time: z.string() }).loose()
const recipientSchema = z.object({ daily_summary: z.boolean().optional() }).loose()

/**
 * The Preferences page: organization settings (`GET`/`PATCH /orgs/{org}`), the daily summary
 * (report settings + recipients) and the old-data clean-up. Only admins may change them.
 * Grace period and heartbeat have no organization setting in the backend (grace is per
 * schedule), so they keep the form's defaults and are not saved.
 */
export function useOrganizationPreferences() {
  const queryClient = useQueryClient()
  const { organization, role } = useSession()
  const isAdmin = role === 'org_admin'
  const details = useOrganizationDetails()

  const summary = useQuery({
    queryKey: ['report-summary', organization?.id],
    enabled: !!organization && isAdmin,
    queryFn: async () => {
      const [settings, recipients] = await Promise.all([
        ApiClient.get(organizationContext.path('/report-settings'), {
          schema: reportSettingsSchema,
        }),
        ApiClient.getAll(organizationContext.path('/report-recipients'), {
          schema: recipientSchema,
        }),
      ])
      return {
        time: settings.send_time.slice(0, 5),
        recipients: recipients.filter((recipient) => recipient.daily_summary).length,
      }
    },
  })

  const org = details.data
  const preferences: PreferencesForm | undefined = org && {
    timeZone: org.timezone,
    gracePeriod: 10,
    heartbeat: 30,
    minAttendance: org.min_attendance_percent,
    trackIdle: org.rules.idle_tracking ?? false,
    allowBreaks: org.rules.breaks_allowed ?? true,
    latenessAlerts: org.rules.mentor_lateness_alerts ?? false,
    recordingConsent: org.rules.recording_consent_notice ?? true,
    dailySummary: (summary.data?.recipients ?? 0) > 0,
  }

  const save = useMutation({
    mutationFn: (values: PreferencesForm) =>
      ApiClient.patch(organizationContext.path(), {
        timezone: values.timeZone,
        settings: {
          min_attendance_percent: values.minAttendance,
          idle_tracking: values.trackIdle,
          breaks_allowed: values.allowBreaks,
          mentor_lateness_alerts: values.latenessAlerts,
          recording_consent_notice: values.recordingConsent,
        },
      }),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: organizationKeys.details(organization?.id) }),
    // The Save button spins meanwhile.
    meta: { pending: false, success: 'feedback.preferences.saved' },
  })

  /** Sessions that ended more than a year ago, with their attendance (audit-logged). */
  const deleteOldData = useMutation({
    mutationFn: () => ApiClient.delete(organizationContext.path('/attendance/history')),
    meta: { pending: 'feedback.deleting', success: 'feedback.preferences.oldDataDeleted' },
  })

  return {
    details,
    preferences,
    summary: summary.data ?? { time: '08:00', recipients: 0 },
    canEdit: isAdmin,
    save,
    deleteOldData,
  }
}
