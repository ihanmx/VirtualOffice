import { HardDrive } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { StatusBadge } from '@/shared/components/molecules'
import type { DriveConnection } from '../../types/admin.types'

const outline = 'border-line-strong px-4 text-body-1 text-fg-slate'

export interface DriveConnectionCardProps {
  drive: DriveConnection
  onChangeFolder: () => void
  onDisconnect: () => void
  onConnect: () => void
}

/** Google Drive destination for finished recordings: account → folder, change or disconnect. */
export function DriveConnectionCard({
  drive,
  onChangeFolder,
  onDisconnect,
  onConnect,
}: DriveConnectionCardProps) {
  const { t } = useTranslation()

  return (
    <section className="flex flex-wrap items-center gap-4 rounded-24 border border-line-strong bg-surface px-5 py-8">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-12 bg-background text-brand-to">
        <HardDrive aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-body-2 text-fg-default">
          {t(
            drive.connected
              ? 'admin.recordings.drive.connectedTitle'
              : 'admin.recordings.drive.title',
          )}
        </h3>
        <p className="mt-1 text-body-3 break-words text-fg-slate">
          {drive.connected ? (
            <>
              {drive.account} <span aria-hidden="true">→</span>
              <span className="sr-only">{t('admin.recordings.drive.into')}</span> {drive.folder}
            </>
          ) : (
            t('admin.recordings.drive.pendingHint')
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge tone={drive.connected ? 'success' : 'warning'}>
          {t(
            drive.connected
              ? 'admin.recordings.drive.connected'
              : 'admin.recordings.drive.notConnected',
          )}
        </StatusBadge>
        {drive.connected ? (
          <>
            <Button variant="neutral" size="md" className={outline} onClick={onChangeFolder}>
              {t('admin.recordings.drive.changeFolder')}
            </Button>
            <Button variant="neutral" size="md" className={outline} onClick={onDisconnect}>
              {t('admin.recordings.drive.disconnect')}
            </Button>
          </>
        ) : (
          <Button size="md" className="px-4 text-body-1" onClick={onConnect}>
            {t('admin.recordings.drive.connect')}
          </Button>
        )}
      </div>
    </section>
  )
}
