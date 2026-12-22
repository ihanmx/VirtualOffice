import { ApiClient, organizationContext } from '@/services/api'
import {
  attendanceDtoSchema,
  attendanceRecordSchema,
  correctionRequestSchema,
  dashboardSchema,
  presenceResponseSchema,
  summaryRowSchema,
  toApiStatus,
} from '../schema/attendance.schema'
import type {
  AttendanceCorrectionRequest,
  AttendanceDashboard,
  AttendanceDto,
  AttendanceFilters,
  AttendanceRecordDto,
  AttendanceSummaryRow,
  CorrectionRequestDto,
  JoinResponse,
} from '../types/attendance.types'

/**
 * Attendance (docs/api/backend/07-API-REFERENCE.md, "Attendance and reports"). The server computes
 * every status; the browser only reports presence (join / heartbeat / leave) with a connection id
 * per tab. Events carry no time: the server stamps them (SRS Appendix B).
 */
const org = (path: string) => organizationContext.path(path)

/** One id per tab, so the server can tell this browser's connection from another tab's. */
const connectionId = crypto.randomUUID()

function signal(action: 'join' | 'heartbeat' | 'leave', init?: { keepalive?: boolean }) {
  return ApiClient.post(
    org('/presence'),
    { connection_id: connectionId, action },
    {
      schema: presenceResponseSchema,
      ...(init?.keepalive ? { adapter: 'fetch', fetchOptions: { keepalive: true } } : {}),
    },
  )
}

export const attendanceKeys = {
  all: ['attendance'] as const,
  list: (filters: AttendanceFilters) => ['attendance', 'list', filters] as const,
  dashboard: (filters: AttendanceFilters) => ['attendance', 'dashboard', filters] as const,
  summary: (filters: AttendanceFilters & { period?: string }) =>
    ['attendance', 'summary', filters] as const,
  requests: ['attendance', 'requests'] as const,
  record: (id: string) => ['attendance', 'record', id] as const,
}

export const attendanceApi = {
  async join(): Promise<JoinResponse> {
    const response = await signal('join')
    return { tracking: true, heartbeat_seconds: response.heartbeat_seconds }
  },

  async heartbeat(): Promise<void> {
    await signal('heartbeat')
  },

  /** `keepalive` lets the request finish while the tab is closing. */
  async leave(): Promise<void> {
    await signal('leave', { keepalive: true })
  },

  /** Per-session rows (admins: everyone; mentors: their students; students: themselves). */
  list(filters: AttendanceFilters): Promise<AttendanceDto[]> {
    return ApiClient.getAll(org('/attendance'), { params: filters, schema: attendanceDtoSchema })
  },

  /** One record with its timeline (admins, or the member themself; not mentors for students). */
  get(id: string): Promise<AttendanceRecordDto> {
    return ApiClient.get(org(`/attendance/${encodeURIComponent(id)}`), {
      schema: attendanceRecordSchema,
    })
  },

  dashboard(filters: AttendanceFilters): Promise<AttendanceDashboard> {
    return ApiClient.get(org('/attendance/dashboard'), { params: filters, schema: dashboardSchema })
  },

  /** Per-member totals; with `period` one row per member and bucket (trend). */
  summary(
    filters: AttendanceFilters & { period?: 'day' | 'week' | 'month' },
  ): Promise<AttendanceSummaryRow[]> {
    return ApiClient.getAll(org('/attendance/summary'), {
      params: filters,
      schema: summaryRowSchema,
    })
  },

  /** Admin correction (`id` = attendance session id). */
  correct(id: string, { status, reason, latenessMin }: AttendanceCorrectionRequest): Promise<void> {
    return ApiClient.post(org(`/attendance/${encodeURIComponent(id)}/corrections`), {
      status: toApiStatus(status),
      reason,
      ...(latenessMin === undefined ? {} : { counted_late_minutes: latenessMin }),
    })
  },

  /** Review requests: admins get the queue, others their own. */
  requests(status?: 'pending' | 'applied' | 'dismissed'): Promise<CorrectionRequestDto[]> {
    return ApiClient.getAll(org('/correction-requests'), {
      params: status ? { status } : {},
      schema: correctionRequestSchema,
    })
  },

  /** Ask an admin to review one of your records (students and mentors). */
  requestReview(attendanceSessionId: string, reason: string): Promise<void> {
    return ApiClient.post(org('/correction-requests'), {
      attendance_session_id: attendanceSessionId,
      reason,
    })
  },

  dismissRequest(id: string, reason?: string): Promise<void> {
    return ApiClient.post(org(`/correction-requests/${encodeURIComponent(id)}/dismiss`), {
      reason: reason ?? null,
    })
  },

  /** CSV of the per-session detail (admins; mentors for their students). */
  async exportCsv(filters: AttendanceFilters): Promise<Blob> {
    return ApiClient.get<Blob>(org('/attendance/export'), {
      params: filters,
      responseType: 'blob',
    })
  },
}
