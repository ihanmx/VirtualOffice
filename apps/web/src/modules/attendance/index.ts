/**
 * Attendance module public API: the tracker that sends join / heartbeat / leave while you are in
 * the office, the attendance lists and admin corrections. Statuses, lateness and connected time
 * are computed by the server (SRS §5); this module only sends signals and shows results.
 */
export { TrackerStatusBadge } from './components/TrackerStatusBadge'
export { useAttendanceList } from './hooks/useAttendanceList'
export { useAttendanceTracker } from './hooks/useAttendanceTracker'
export { useCorrectAttendance } from './hooks/useCorrectAttendance'
export type { AttendanceFilters, TrackerStatus } from './types/attendance.types'
