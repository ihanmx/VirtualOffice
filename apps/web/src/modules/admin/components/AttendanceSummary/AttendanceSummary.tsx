import { AttendanceBadge } from '@/shared/components/molecules'
import { ATTENDANCE_STATUSES, type AttendanceStatus } from '@/shared/utils/attendance'

/** One card per attendance status with today's count. */
export function AttendanceSummary({ counts }: { counts: Record<AttendanceStatus, number> }) {
  return (
    <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3 xl:grid-cols-6">
      {ATTENDANCE_STATUSES.map((status) => (
        <li key={status} className="flex flex-col gap-4 rounded-24 bg-surface p-4 pb-7">
          <AttendanceBadge status={status} className="self-start" />
          <span className="text-h2 font-bold text-fg-default">{counts[status]}</span>
        </li>
      ))}
    </ul>
  )
}
