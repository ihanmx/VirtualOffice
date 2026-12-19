import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { officeMock } from '@/mocks/office.mock'
import { TrackerStatusBadge, useAttendanceTracker } from '@/modules/attendance'
import { useLiveOffice, WorldStatusBadge } from '@/modules/world'
import { VirtualOfficeView } from '@/shared/components/organisms'

/**
 * Virtual office — source: docs/ui/04-student-dashboard/Virtual office(-1) (2).png (shared view).
 * Being here counts as attendance: join / heartbeats / leave (SRS §5.2). The live 2D world when
 * the world server runs; the office picture otherwise.
 */
export function StudentOfficePage() {
  const navigate = useNavigate()
  const tracker = useAttendanceTracker()
  const world = useLiveOffice(officeMock)
  return (
    <VirtualOfficeView
      office={world.office}
      scene={world.scene}
      onResetView={world.resetView}
      status={
        <>
          <WorldStatusBadge status={world.status} />
          <TrackerStatusBadge status={tracker} />
        </>
      }
      onLeave={() => void navigate(paths.student.home)}
    />
  )
}
