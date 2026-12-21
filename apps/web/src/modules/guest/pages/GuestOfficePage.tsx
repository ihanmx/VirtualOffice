import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { officeMock } from '@/mocks/office.mock'
import { MediaStatusBadge, useOfficeCall } from '@/modules/media'
import { useLiveOffice, WorldStatusBadge } from '@/modules/world'
import { Button, buttonVariants, Skeleton, Spinner } from '@/shared/components/atoms'
import { RoomChatPanel, VirtualOfficeView } from '@/shared/components/organisms'
import { useGuestRoomChat, useGuestVisit } from '../hooks/useGuestVisit'
import type { GuestVisit } from '../schema/guest.schema'

/** The office for an admitted guest: world and call with guest tokens (what the link allows). */
function GuestOffice({ visit, onLeave }: { visit: GuestVisit; onLeave: () => void }) {
  const { t } = useTranslation()
  const chat = useGuestRoomChat(visit.room.id, visit.id, visit.permissions.chat)
  const world = useLiveOffice(officeMock, {
    workspaceId: visit.room.workspace_id,
    organizationName: visit.organization.name,
  })
  const call = useOfficeCall(world.audience, world.workspaceId, world.room.id, {
    name: visit.display_name,
  })
  const live = world.status === 'connected'
  return (
    <VirtualOfficeView
      office={live ? { ...world.office, call: call.call } : world.office}
      callControls={call.controls}
      scene={world.scene}
      onResetView={world.resetView}
      onZoom={world.zoomBy}
      status={
        <>
          <WorldStatusBadge status={world.status} />
          <MediaStatusBadge status={call.status} error={call.error} />
        </>
      }
      aside={
        visit.permissions.chat && (
          <RoomChatPanel
            title={t('office.roomChat', { room: visit.room.name })}
            messages={chat.messages}
            onSend={chat.send}
            error={chat.error}
          />
        )
      }
      onLeave={onLeave}
    />
  )
}

/** `/guest` — a guest's visit: the waiting room until a host lets them in, then the office. */
export function GuestOfficePage() {
  const { t } = useTranslation()
  const { visit, leave } = useGuestVisit()
  const data = visit.data

  let content
  if (visit.isPending) {
    content = (
      <div
        role="status"
        aria-busy="true"
        className="flex w-full max-w-md flex-col items-center gap-4"
      >
        <span className="sr-only">{t('link.loading')}</span>
        <Skeleton className="size-16 rounded-full" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-full" />
      </div>
    )
  } else if (data?.status === 'admitted') {
    return (
      <div className="mx-auto max-w-360 p-4 sm:p-6">
        <GuestOffice visit={data} onLeave={() => leave.mutate()} />
      </div>
    )
  } else if (data?.status === 'waiting') {
    content = (
      <>
        <Spinner size="lg" label={t('guests.waiting')} />
        <h1 className="mt-6 text-h4 font-bold text-fg-default">{t('guests.waiting')}</h1>
        <p className="mt-4 text-body-2 text-fg-muted">
          {t('guests.waitingBody', { organization: data.organization.name, room: data.room.name })}
        </p>
        <Button
          variant="neutral"
          className="mt-8 border-line-strong px-4"
          loading={leave.isPending}
          onClick={() => leave.mutate()}
        >
          {t('guests.leave')}
        </Button>
      </>
    )
  } else {
    // Refused, ended, expired, or no guest visit in this browser.
    content = (
      <>
        <h1 className="text-h4 font-bold text-fg-default">{t('guests.endedTitle')}</h1>
        <p className="mt-4 text-body-2 text-fg-muted">
          {t(data?.status === 'denied' ? 'guests.denied' : 'guests.ended')}
        </p>
        <Link to={paths.home} className={buttonVariants({ className: 'mt-8 px-6' })}>
          {t('link.home')}
        </Link>
      </>
    )
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      {content}
    </main>
  )
}
