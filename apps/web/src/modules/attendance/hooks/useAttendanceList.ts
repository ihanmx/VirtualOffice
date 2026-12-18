import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { useRealtimeEvent, useRealtimeStatus } from '@/shared/hooks/useRealtime'
import { attendanceApi, attendanceKeys } from '../api/attendance.api'
import type { AttendanceDto, AttendanceFilters } from '../types/attendance.types'
import { toAttendanceRecord } from '../utils/attendance.mappers'

/** Only while the realtime connection is down: refresh this often instead. */
const FALLBACK_REFRESH_MS = 15_000

/**
 * Attendance rows of a day in the active organization, as table rows (times in the
 * organization's time zone, the user's language). Statuses are computed by the server.
 * Live: the server announces `attendance.updated` on the organization's channel.
 */
export function useAttendanceList<Team extends string = string>(filters: AttendanceFilters) {
  const { i18n } = useTranslation()
  const queryClient = useQueryClient()
  const { organization } = useSession()
  const realtimeStatus = useRealtimeStatus()
  const timeZone = organization?.timezone ?? 'UTC'
  const locale = i18n.language

  useRealtimeEvent(
    organization ? `organization.${organization.id}.attendance` : null,
    'attendance.updated',
    {
      onEvent: () => void queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
      onSubscribed: () => void queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
    },
  )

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
    refetchInterval: realtimeStatus === 'connected' ? false : FALLBACK_REFRESH_MS,
  })
}
