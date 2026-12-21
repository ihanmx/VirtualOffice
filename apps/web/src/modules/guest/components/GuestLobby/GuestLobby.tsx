import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { Button } from '@/shared/components/atoms'
import { Alert, Panel } from '@/shared/components/molecules'
import { useWaitingGuests } from '../../hooks/useGuestVisit'
import { GuestWaitingPopups } from './GuestWaitingPopups'

/** Hosts (admins, mentors) in the office: guests waiting at the door, to let in or refuse. */
export function GuestLobby() {
  const { t } = useTranslation()
  const { organization } = useSession()
  const { waiting, admit, deny } = useWaitingGuests(organization?.id)
  const guests = waiting.data ?? []
  if (!guests.length) return null
  const busy = admit.isPending || deny.isPending

  return (
    <>
      <GuestWaitingPopups
        guests={guests}
        busy={busy}
        onAdmit={(id) => admit.mutate(id)}
        onDeny={(id) => deny.mutate(id)}
      />
      <Panel
        title={
          <span className="text-body-1">{t('guests.waitingTitle', { count: guests.length })}</span>
        }
        className="border-line-strong"
      >
        {(admit.error ?? deny.error) && (
          <Alert tone="error" className="mb-3">
            {(admit.error ?? deny.error)?.message}
          </Alert>
        )}
        <ul>
          {guests.map((guest) => (
            <li
              key={guest.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle py-3 last:border-b-0"
            >
              <div className="min-w-0">
                <p className="text-body-3 font-semibold text-fg-default">{guest.display_name}</p>
                <p className="text-body-4 text-fg-muted">
                  {[guest.room?.name, guest.link?.label].filter(Boolean).join(' · ')}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="neutral"
                  size="md"
                  className="border-line-strong px-4"
                  loading={deny.isPending && deny.variables === guest.id}
                  disabled={busy}
                  onClick={() => deny.mutate(guest.id)}
                >
                  {t('guests.deny')}
                </Button>
                <Button
                  size="md"
                  className="px-4"
                  loading={admit.isPending && admit.variables === guest.id}
                  disabled={busy}
                  onClick={() => admit.mutate(guest.id)}
                >
                  {t('guests.admit')}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  )
}
