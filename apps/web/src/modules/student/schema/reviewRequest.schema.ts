import { z } from 'zod'
import { attendanceCorrectionSchema } from '@/shared/schema/attendanceCorrection.schema'

/** A student asks an admin to review one session's status. Messages are i18n keys. */
export const reviewRequestSchema = z.object({
  sessionId: z.string().min(1, { error: 'student.attendance.requestDialog.sessionError' }),
  reason: attendanceCorrectionSchema.shape.reason,
})

export type ReviewRequestForm = z.infer<typeof reviewRequestSchema>
