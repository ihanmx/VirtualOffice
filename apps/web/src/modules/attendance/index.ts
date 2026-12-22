/**
 * Attendance module public API: the tracker that sends join / heartbeat / leave while you are in
 * the office, the attendance lists and admin corrections. Statuses, lateness and connected time
 * are computed by the server (SRS §5); this module only sends signals and shows results.
 */
export { AttendanceRecordDialog } from './components/AttendanceRecordDialog'
export { MyRecentSessions } from './components/MyRecentSessions'
export { TrackerStatusBadge } from './components/TrackerStatusBadge'
export { useAttendanceList } from './hooks/useAttendanceList'
export { useAttendanceTracker } from './hooks/useAttendanceTracker'
export {
  useAttendanceDashboard,
  useAttendanceRows,
  useAttendanceSummary,
  useCorrectionRequests,
  useRequestReview,
} from './hooks/useAttendanceReports'
export { useCorrectAttendance, useDismissRequest } from './hooks/useCorrectAttendance'
export { useMyAttendance } from './hooks/useMyAttendance'
export { attendanceApi } from './api/attendance.api'
export { toAppStatus } from './schema/attendance.schema'
export type {
  AttendanceDashboard,
  AttendanceDto,
  AttendanceFilters,
  AttendanceStats,
  AttendanceSummaryRow,
  CorrectionRequestDto,
  TrackerStatus,
} from './types/attendance.types'
