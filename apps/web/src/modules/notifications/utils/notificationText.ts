import type { TFunction } from 'i18next'
import { attendanceLabelKey, type AttendanceStatus } from '@/shared/utils/attendance'
import { humanize } from '@/shared/utils/labels'

/**
 * Title and body for a notification, from its `kind` and data (text lives in the locale files
 * under `notifications.kinds.<kind>`). Unknown kinds get a generic title and their own
 * name ("support_access.requested" → "Support access requested").
 */
export function notificationText(
  t: TFunction,
  data: { kind: string } & Record<string, unknown>,
): { title: string; body?: string } {
  const key = `notifications.kinds.${data.kind.replace('.', '_')}`
  if (!t(`${key}.title`, { defaultValue: '' })) {
    return { title: t('notifications.generic'), body: humanize(data.kind) }
  }

  const params: Record<string, unknown> = { ...data }
  if (typeof data.status === 'string') {
    params.status = t(attendanceLabelKey(data.status as AttendanceStatus))
  }
  const body = t(`${key}.body`, { ...params, defaultValue: '' })
  return { title: t(`${key}.title`, params), body: body || undefined }
}
