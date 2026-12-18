import { useQuery } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { attendanceApi, attendanceKeys } from '../api/attendance.api'
import type { AttendanceDto, AttendanceFilters } from '../types/attendance.types'
import { toAttendanceRecord } from '../utils/attendance.mappers'

/** Until live updates arrive over the realtime channel (services plan, step 3), refresh this often. */
const REFRESH_MS = 15_000

/**
 * Attendance rows of a day in the active organization, as table rows (times in the
 * organization's time zone, the user's language). Statuses are computed by the server.
 */
export function useAttendanceList<Team extends string = string>(filters: AttendanceFilters) {
  const { i18n } = useTranslation()
  const { organization } = useSession()
  const timeZone = organization?.timezone ?? 'UTC'
  const locale = i18n.language

  const select = useCallback(
    (rows: AttendanceDto[]) =>
      rows.map((row) => toAttendanceRecord<Team>(row, { locale, timeZone })),
    [locale, timeZone],
  )

  return useQuery({
    queryKey: attendanceKeys.list(filters),
    queryFn: () => attendanceApi.list(filters),
    select,
    enabled: !!organization,
    refetchInterval: REFRESH_MS,
  })
}
