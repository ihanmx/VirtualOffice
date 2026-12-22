import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { officeMock } from '@/mocks/office.mock'
import { TrackerStatusBadge, useAttendanceTracker } from '@/modules/attendance'
import { RoomChat } from '@/modules/chat'
import { GuestLobby } from '@/modules/guest'
import { MediaStatusBadge, MeetingHostPanel, useOfficeCall } from '@/modules/media'
import { RecordingNotice, useOfficeRecording } from '@/modules/recordings'
import { useLiveOffice, WorldStatusBadge } from '@/modules/world'
import { VirtualOfficeView } from '@/shared/components/organisms'

/**
 * Virtual office — source: docs/ui/03-mentor-dashboard/Virtual office(-1).png (shared view).
 * Being here counts as attendance: join / heartbeats / leave (SRS §5.2). The live 2D world when
 * the world server runs; the office picture otherwise.
 */
export function MentorOfficePage() {
  const navigate = useNavigate()
  const tracker = useAttendanceTracker()
  const world = useLiveOffice(officeMock)
  const call = useOfficeCall(world.audience, world.workspaceId, world.room.id)
  const recording = useOfficeRecording(world.workspaceId, world.room)
  const live = world.status === 'connected'
  return (
    <VirtualOfficeView
      office={live ? { ...world.office, call: call.call } : world.office}
      callControls={recording.withRecordControl(call.controls)}
      notice={world.notice}
      scene={world.scene}
      onResetView={world.resetView}
      onZoom={world.zoomBy}
      officePicker={world.officePicker}
      status={
        <>
          <RecordingNotice recording={recording.recordingHere} failed={recording.failed} />
          <WorldStatusBadge status={world.status} />
          <MediaStatusBadge status={call.status} error={call.error} />
          <TrackerStatusBadge status={tracker} />
        </>
      }
      aside={
        <>
          <GuestLobby />
          <RoomChat workspaceId={world.workspaceId} room={world.room} />
        </>
      }
      hostControls={
        live && (
          <MeetingHostPanel
            workspaceId={world.workspaceId}
            room={world.room}
            people={world.audience}
          />
        )
      }
      onLeave={() => void navigate(paths.mentor.home)}
    />
  )
}
