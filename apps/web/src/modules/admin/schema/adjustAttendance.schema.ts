import { z } from 'zod'
import { ATTENDANCE_STATUSES } from '@/shared/utils/attendance'

/** SRS: every correction needs a reason and lands in the audit log. Messages are i18n keys. */
export const adjustAttendanceSchema = z.object({
  status: z.enum(ATTENDANCE_STATUSES),
  reason: z.string().trim().min(5, { error: 'admin.attendance.adjustDialog.reasonError' }).max(500),
})

export type AdjustAttendanceForm = z.infer<typeof adjustAttendanceSchema>
