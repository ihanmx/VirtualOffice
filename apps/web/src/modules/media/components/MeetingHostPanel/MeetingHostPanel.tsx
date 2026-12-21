import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { Button } from '@/shared/components/atoms'
import { Alert, Panel } from '@/shared/components/molecules'
import { mediaApi } from '../../api/media.api'

const HOST_ROLES = new Set(['org_admin', 'super_admin', 'mentor'])

export interface MeetingHostPanelProps {
  workspaceId: string | null
  /** The meeting room you're in ("" = open area: no host controls). */
  room: { id: string; name: string }
  /** People in the room with you (call identity = world id). */
  people: { userId: string; name: string }[]
}

/**
 * Host controls for admins and mentors in a meeting room (SRS FR-VO-05): mute someone or everyone,
 * stop or allow screen sharing, lower raised hands. LiveKit enforces what the server decides.
 */
export function MeetingHostPanel({ workspaceId, room, people }: MeetingHostPanelProps) {
  const { t } = useTranslation()
  const { role } = useSession()
  const action = useMutation({
    mutationFn: async (run: (workspaceId: string, roomId: string) => Promise<void>) => {
      if (workspaceId && room.id) await run(workspaceId, room.id)
    },
  })
  if (!role || !HOST_ROLES.has(role) || !workspaceId || !room.id) return null
  const busy = action.isPending
  const button = (label: string, run: Parameters<typeof action.mutate>[0], key?: string) => (
    <Button
      key={key ?? label}
      variant="neutral"
      size="md"
      className="border-line-strong px-4"
      disabled={busy}
      onClick={() => action.mutate(run)}
    >
      {label}
    </Button>
  )

  return (
    <Panel
      title={<span className="text-body-1">{t('office.host.title', { room: room.name })}</span>}
      className="border-line-strong"
      action={
        <div className="flex flex-wrap gap-2">
          {button(t('office.host.muteAll'), (ws, r) => mediaApi.mute(ws, r, null, true))}
          {button(t('office.host.unmuteAll'), (ws, r) => mediaApi.mute(ws, r, null, false))}
          {button(t('office.host.lowerHands'), (ws, r) => mediaApi.lowerHands(ws, r, null))}
          {button(t('office.host.stopScreens'), (ws, r) =>
            mediaApi.screenShare(ws, r, null, false),
          )}
          {button(t('office.host.allowScreens'), (ws, r) =>
            mediaApi.screenShare(ws, r, null, true),
          )}
        </div>
      }
    >
      {action.isError && (
        <Alert tone="error" className="mb-3">
          {action.error.message}
        </Alert>
      )}
      {people.length === 0 ? (
        <p className="text-body-3 text-fg-muted">{t('office.host.empty')}</p>
      ) : (
        <ul>
          {people.map((person) => (
            <li
              key={person.userId}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle py-3 last:border-b-0"
            >
              <span className="text-body-3 font-semibold text-fg-default">{person.name}</span>
              <div className="flex flex-wrap gap-2">
                {button(
                  t('office.host.mute'),
                  (ws, r) => mediaApi.mute(ws, r, person.userId, true),
                  'm',
                )}
                {button(
                  t('office.host.lowerHand'),
                  (ws, r) => mediaApi.lowerHands(ws, r, person.userId),
                  'h',
                )}
                {button(
                  t('office.host.stopScreen'),
                  (ws, r) => mediaApi.screenShare(ws, r, person.userId, false),
                  's',
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
