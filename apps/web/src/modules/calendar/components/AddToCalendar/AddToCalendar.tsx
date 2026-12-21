import { CalendarPlus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Skeleton } from '@/shared/components/atoms'
import { Alert, ConfirmDialog, Modal } from '@/shared/components/molecules'
import { useCalendarConnection } from '../../hooks/useCalendarConnection'

const outline = 'border-line-strong px-4 text-fg-slate'

/**
 * "Add to calendar" (SRS FR-VO-10): connect Google Calendar; the backend keeps your scheduled
 * sessions in an app calendar there. (The backend offers no .ics feed for Outlook / Apple.)
 */
export function AddToCalendar() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [confirmDisconnect, setConfirmDisconnect] = useState(false)
  const { connection, connect, disconnect } = useCalendarConnection(open)
  const connected = connection.data?.state === 'connected'
  const failed = connect.error ?? disconnect.error

  return (
    <>
      <Button variant="neutral" size="md" className={outline} onClick={() => setOpen(true)}>
        <CalendarPlus aria-hidden="true" className="size-4" />
        {t('calendar.add')}
      </Button>

      <Modal
        open={open}
        onOpenChange={setOpen}
        title={t('calendar.title')}
        description={t('calendar.description')}
        footer={
          <>
            {connected && (
              <Button
                variant="neutral"
                size="md"
                className="me-auto border-error px-4 text-fg-error"
                loading={disconnect.isPending}
                onClick={() => setConfirmDisconnect(true)}
              >
                {t('calendar.disconnect')}
              </Button>
            )}
            <Button
              variant="neutral"
              size="md"
              className="border-line-strong px-4"
              onClick={() => setOpen(false)}
            >
              {t('common.close')}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          {connection.isPending && (
            <div role="status" aria-busy="true" className="flex flex-col gap-2">
              <span className="sr-only">{t('calendar.loading')}</span>
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-10 w-40" />
            </div>
          )}
          {connection.isError && <p className="text-body-3 text-fg-error">{t('calendar.error')}</p>}
          {failed && <Alert tone="error">{failed.message}</Alert>}

          {connected ? (
            <Alert tone="success">
              {t('calendar.connected', { account: connection.data?.account_email ?? '' })}
            </Alert>
          ) : (
            connection.data && (
              <Button
                size="md"
                className="self-start px-4"
                loading={connect.isPending}
                onClick={() => connect.mutate()}
              >
                {t('calendar.connect')}
              </Button>
            )
          )}
          <p className="text-body-3 text-fg-slate">{t('calendar.refreshNote')}</p>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmDisconnect}
        onOpenChange={setConfirmDisconnect}
        tone="danger"
        title={t('calendar.disconnectDialog.title')}
        description={t('calendar.disconnectDialog.description')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('calendar.disconnect')}
        onConfirm={() => disconnect.mutate()}
      />
    </>
  )
}
