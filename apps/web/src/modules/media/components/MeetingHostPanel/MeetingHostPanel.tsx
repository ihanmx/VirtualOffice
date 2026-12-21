import { useMutation } from '@tanstack/react-query'
import { ShieldCheck, X } from 'lucide-react'
import { Popover } from 'radix-ui'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { Button, Tooltip } from '@/shared/components/atoms'
import { Alert, callButtonClass } from '@/shared/components/molecules'
import { mediaApi } from '../../api/media.api'

const HOST_ROLES = new Set(['org_admin', 'super_admin', 'mentor'])

type Run = (workspaceId: string, roomId: string) => Promise<void>

export interface MeetingHostPanelProps {
  workspaceId: string | null
  /** The meeting room you're in ("" = open area: no host controls). */
  room: { id: string; name: string }
  /** People in the room with you (call identity = world id). */
  people: { userId: string; name: string }[]
}

/**
 * Host controls for admins and mentors in a meeting room (SRS FR-VO-05): mute someone or everyone,
 * stop or allow screen sharing, lower raised hands. A call-toolbar button that opens a pop-up over
 * the office, so hosts never scroll away from the call. LiveKit enforces what the server decides.
 */
export function MeetingHostPanel({ workspaceId, room, people }: MeetingHostPanelProps) {
  const { t } = useTranslation()
  const { role } = useSession()
  const action = useMutation({
    mutationFn: async ({ run }: { key: string; done: string; run: Run }) => {
      if (workspaceId && room.id) await run(workspaceId, room.id)
    },
    // The pop-up shows the spinner, "Done: …" and any error.
    meta: { pending: false, success: false, error: false },
  })
  if (!role || !HOST_ROLES.has(role) || !workspaceId || !room.id) return null

  /** `done` names the action in the success message (with the person's name). */
  const button = (key: string, text: string, run: Run, done = text) => (
    <Button
      key={key}
      variant="neutral"
      size="md"
      className="border-line-strong px-4"
      loading={action.isPending && action.variables.key === key}
      disabled={action.isPending}
      onClick={() => action.mutate({ key, done, run })}
    >
      {text}
    </Button>
  )
  const title = t('office.host.title', { room: room.name })

  return (
    <Popover.Root onOpenChange={() => action.reset()}>
      <Tooltip content={t('office.host.open')}>
        <Popover.Trigger aria-label={t('office.host.open')} className={callButtonClass}>
          <ShieldCheck aria-hidden="true" className="size-5" />
        </Popover.Trigger>
      </Tooltip>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="end"
          sideOffset={12}
          collisionPadding={12}
          aria-label={title}
          className="z-50 flex max-h-[min(32rem,var(--radix-popover-content-available-height))] w-[min(30rem,calc(100vw-1.5rem))] flex-col rounded-16 border border-line-strong bg-surface shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line-subtle px-4 py-3">
            <h2 className="text-body-1 font-semibold text-fg-default">{title}</h2>
            <Popover.Close
              aria-label={t('office.host.close')}
              className="flex size-8 cursor-pointer items-center justify-center rounded-8 text-fg-slate hover:bg-background"
            >
              <X aria-hidden="true" className="size-4" />
            </Popover.Close>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {action.isError && (
              <Alert tone="error" className="mb-3">
                {action.error.message}
              </Alert>
            )}
            {action.isSuccess && (
              <Alert tone="success" className="mb-3">
                {t('office.host.done', { action: action.variables.done })}
              </Alert>
            )}
            <div className="flex flex-wrap gap-2">
              {button('muteAll', t('office.host.muteAll'), (ws, r) =>
                mediaApi.mute(ws, r, null, true),
              )}
              {button('unmuteAll', t('office.host.unmuteAll'), (ws, r) =>
                mediaApi.mute(ws, r, null, false),
              )}
              {button('lowerHands', t('office.host.lowerHands'), (ws, r) =>
                mediaApi.lowerHands(ws, r, null),
              )}
              {button('stopScreens', t('office.host.stopScreens'), (ws, r) =>
                mediaApi.screenShare(ws, r, null, false),
              )}
              {button('allowScreens', t('office.host.allowScreens'), (ws, r) =>
                mediaApi.screenShare(ws, r, null, true),
              )}
            </div>

            {people.length === 0 ? (
              <p className="mt-4 text-body-3 text-fg-muted">{t('office.host.empty')}</p>
            ) : (
              <ul className="mt-2">
                {people.map((person) => (
                  <li
                    key={person.userId}
                    className="flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle py-3 last:border-b-0"
                  >
                    <span className="text-body-3 font-semibold text-fg-default">{person.name}</span>
                    <div className="flex flex-wrap gap-2">
                      {button(
                        `mute-${person.userId}`,
                        t('office.host.mute'),
                        (ws, r) => mediaApi.mute(ws, r, person.userId, true),
                        `${t('office.host.mute')} · ${person.name}`,
                      )}
                      {button(
                        `hand-${person.userId}`,
                        t('office.host.lowerHand'),
                        (ws, r) => mediaApi.lowerHands(ws, r, person.userId),
                        `${t('office.host.lowerHand')} · ${person.name}`,
                      )}
                      {button(
                        `screen-${person.userId}`,
                        t('office.host.stopScreen'),
                        (ws, r) => mediaApi.screenShare(ws, r, person.userId, false),
                        `${t('office.host.stopScreen')} · ${person.name}`,
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
