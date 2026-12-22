import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { officeMock } from '@/mocks/office.mock'
import { RoomChat } from '@/modules/chat'
import { GuestLobby } from '@/modules/guest'
import { MediaStatusBadge, MeetingHostPanel, useOfficeCall } from '@/modules/media'
import { RecordingNotice, useOfficeRecording } from '@/modules/recordings'
import { useLiveOffice, WorldStatusBadge } from '@/modules/world'
import { Alert } from '@/shared/components/molecules'
import { VirtualOfficeView } from '@/shared/components/organisms'
import { useAccessLinks } from '../hooks/useAccessLinks'

/**
 * Virtual office — source: docs/ui/02-admin-dashboard/Virtual office(-1).png (shared view).
 * The live 2D world when the world server runs; the office picture otherwise. Invite creates an
 * access link (shown once); guests waiting at the door are listed below the office.
 */
export function VirtualOfficePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const world = useLiveOffice(officeMock)
  const call = useOfficeCall(world.audience, world.workspaceId, world.room.id)
  const recording = useOfficeRecording(world.workspaceId, world.room)
  const { create } = useAccessLinks()
  const [createdUrl, setCreatedUrl] = useState<string | null>(null)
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
      onCreateLink={(values) =>
        create.mutate(values, { onSuccess: ({ meta }) => setCreatedUrl(meta.url) })
      }
      status={
        <>
          <RecordingNotice recording={recording.recordingHere} failed={recording.failed} />
          <WorldStatusBadge status={world.status} />
          <MediaStatusBadge status={call.status} error={call.error} />
        </>
      }
      aside={
        <>
          {createdUrl && (
            <Alert tone="success">
              {t('admin.accessLinks.created')}{' '}
              <span className="break-all select-all">{createdUrl}</span>
            </Alert>
          )}
          {create.isError && <Alert tone="error">{create.error.message}</Alert>}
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
      onLeave={() => void navigate(paths.admin.overview)}
    />
  )
}
