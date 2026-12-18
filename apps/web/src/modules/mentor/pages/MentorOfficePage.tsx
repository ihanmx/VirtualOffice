import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { officeMock } from '@/mocks/office.mock'
import { TrackerStatusBadge, useAttendanceTracker } from '@/modules/attendance'
import { VirtualOfficeView } from '@/shared/components/organisms'

/**
 * Virtual office — source: docs/ui/03-mentor-dashboard/Virtual office(-1).png (shared view).
 * Being here counts as attendance: join / heartbeats / leave (SRS §5.2).
 */
export function MentorOfficePage() {
  const navigate = useNavigate()
  const tracker = useAttendanceTracker()
  return (
    <VirtualOfficeView
      office={officeMock}
      onLeave={() => void navigate(paths.mentor.home)}
      status={<TrackerStatusBadge status={tracker} />}
    />
  )
}
