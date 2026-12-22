import { useMutation, useQueryClient } from '@tanstack/react-query'
import { attendanceApi, attendanceKeys } from '../api/attendance.api'
import type { AttendanceCorrectionRequest } from '../types/attendance.types'

/** Admin correction with a reason (SRS §5.2); the lists refresh afterwards. */
export function useCorrectAttendance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: AttendanceCorrectionRequest & { id: string }) =>
      attendanceApi.correct(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
    meta: { success: 'feedback.attendance.corrected' },
  })
}

/** Close a review request without changing the record; the dialog shows the error. */
export function useDismissRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      attendanceApi.dismissRequest(id, reason || undefined),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.requests }),
    meta: { pending: false, error: false, success: 'feedback.attendance.requestDismissed' },
  })
}
