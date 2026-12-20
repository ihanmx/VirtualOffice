import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { officeMock } from '@/mocks/office.mock'
import { MediaStatusBadge, useOfficeCall } from '@/modules/media'
import { RecordingNotice, useOfficeRecording } from '@/modules/recordings'
import { useLiveOffice, WorldStatusBadge } from '@/modules/world'
import { VirtualOfficeView } from '@/shared/components/organisms'

/**
 * Virtual office — source: docs/ui/02-admin-dashboard/Virtual office(-1).png (shared view).
 * The live 2D world when the world server runs; the office picture otherwise.
 */
export function VirtualOfficePage() {
  const navigate = useNavigate()
  const world = useLiveOffice(officeMock)
  const call = useOfficeCall(world.audience, world.workspaceId, world.room.id)
  const recording = useOfficeRecording(world.room, world.recordingHere)
  const live = world.status === 'connected'
  return (
    <VirtualOfficeView
      office={live ? { ...world.office, call: call.call } : world.office}
      callControls={recording.withRecordControl(call.controls)}
      scene={world.scene}
      onResetView={world.resetView}
      status={
        <>
          <RecordingNotice recording={recording.recordingHere} failed={recording.failed} />
          <WorldStatusBadge status={world.status} />
          <MediaStatusBadge status={call.status} error={call.error} />
        </>
      }
      onLeave={() => void navigate(paths.admin.overview)}
    />
  )
}
