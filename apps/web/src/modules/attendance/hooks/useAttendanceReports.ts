import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSession } from '@/modules/auth'
import { attendanceApi, attendanceKeys } from '../api/attendance.api'
import type { AttendanceFilters } from '../types/attendance.types'

/** Dashboard numbers (totals, per team, per day) for a date range. */
export function useAttendanceDashboard(filters: AttendanceFilters) {
  const { organization } = useSession()
  return useQuery({
    queryKey: attendanceKeys.dashboard(filters),
    queryFn: () => attendanceApi.dashboard(filters),
    enabled: !!organization,
  })
}

/** Per-member totals; with `period`, one row per member and bucket. */
export function useAttendanceSummary(
  filters: AttendanceFilters & { period?: 'day' | 'week' | 'month' },
) {
  const { organization } = useSession()
  return useQuery({
    queryKey: attendanceKeys.summary(filters),
    queryFn: () => attendanceApi.summary(filters),
    enabled: !!organization,
  })
}

/** Raw attendance rows (own records for students and mentors). */
export function useAttendanceRows(filters: AttendanceFilters) {
  const { organization } = useSession()
  return useQuery({
    queryKey: attendanceKeys.list(filters),
    queryFn: () => attendanceApi.list(filters),
    enabled: !!organization,
  })
}

/** Review requests (admins: the queue; others: their own). */
export function useCorrectionRequests(status?: 'pending' | 'applied' | 'dismissed') {
  const { organization } = useSession()
  return useQuery({
    queryKey: [...attendanceKeys.requests, status],
    queryFn: () => attendanceApi.requests(status),
    enabled: !!organization,
  })
}

/** Ask an admin to review one of your records. */
export function useRequestReview() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ attendanceId, reason }: { attendanceId: string; reason: string }) =>
      attendanceApi.requestReview(attendanceId, reason),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
    meta: { pending: 'feedback.sending', success: 'feedback.attendance.reviewRequested' },
  })
}
