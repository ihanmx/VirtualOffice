import { useQuery } from '@tanstack/react-query'
import { attendanceApi, attendanceKeys } from '../api/attendance.api'

/** One attendance record with its events and corrections (admins, or the member themself). */
export function useAttendanceRecord(id: string) {
  return useQuery({
    queryKey: attendanceKeys.record(id),
    queryFn: () => attendanceApi.get(id),
  })
}
