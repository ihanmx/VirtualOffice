import { ApiClient } from '@/services/api'
import {
  attendanceDtoSchema,
  attendanceListSchema,
  joinResponseSchema,
} from '../schema/attendance.schema'
import type {
  AttendanceCorrectionRequest,
  AttendanceDto,
  AttendanceFilters,
  JoinResponse,
} from '../types/attendance.types'

/**
 * Attendance endpoints (Laravel API). Contract: docs/api/attendance-contract.md; in development
 * the MSW mocks (src/mocks/handlers/attendance.handlers.ts) implement it.
 * Events carry no time: the server stamps them (SRS Appendix B).
 */
export const attendanceEndpoints = {
  join: '/attendance/join',
  heartbeat: '/attendance/heartbeat',
  leave: '/attendance/leave',
  list: '/attendance',
  correct: (id: string) => `/attendance/${encodeURIComponent(id)}`,
} as const

export const attendanceKeys = {
  all: ['attendance'] as const,
  list: (filters: AttendanceFilters) => ['attendance', 'list', filters] as const,
}

export const attendanceApi = {
  join(): Promise<JoinResponse> {
    return ApiClient.post(attendanceEndpoints.join, undefined, { schema: joinResponseSchema })
  },

  heartbeat(): Promise<void> {
    return ApiClient.post(attendanceEndpoints.heartbeat)
  },

  /** `keepalive` lets the request finish while the tab is closing. */
  leave(): Promise<void> {
    return ApiClient.post(attendanceEndpoints.leave, undefined, {
      adapter: 'fetch',
      fetchOptions: { keepalive: true },
    })
  },

  list(filters: AttendanceFilters): Promise<AttendanceDto[]> {
    return ApiClient.get(attendanceEndpoints.list, {
      params: filters,
      schema: attendanceListSchema,
    })
  },

  correct(id: string, body: AttendanceCorrectionRequest): Promise<AttendanceDto> {
    return ApiClient.patch(attendanceEndpoints.correct(id), body, { schema: attendanceDtoSchema })
  },
}
