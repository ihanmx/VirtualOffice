import { useState } from 'react'
import { RecentSessionsPanel } from '@/shared/components/organisms'
import type { AttendedSession } from '@/shared/types/attendance'
import { AttendanceRecordDialog } from '../AttendanceRecordDialog'

/** Your own recent sessions, each opening its attendance timeline. */
export function MyRecentSessions({ sessions }: { sessions: AttendedSession[] }) {
  const [opened, setOpened] = useState<AttendedSession | null>(null)
  return (
    <>
      <RecentSessionsPanel sessions={sessions} onDetails={setOpened} />
      {opened?.attendanceId && (
        <AttendanceRecordDialog
          attendanceId={opened.attendanceId}
          title={opened.title}
          onClose={() => setOpened(null)}
        />
      )}
    </>
  )
}
