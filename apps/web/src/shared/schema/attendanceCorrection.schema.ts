import { z } from 'zod'
import { ATTENDANCE_STATUSES } from '@/shared/utils/attendance'

/**
 * An attendance correction (admin) or correction request (mentor). SRS: every change needs a reason
 * and lands in the audit log. Messages are i18n keys.
 */
export const attendanceCorrectionSchema = z.object({
  status: z.enum(ATTENDANCE_STATUSES),
  reason: z.string().trim().min(5, { error: 'attendance.correction.reasonError' }).max(500),
})

export type AttendanceCorrectionForm = z.infer<typeof attendanceCorrectionSchema>
