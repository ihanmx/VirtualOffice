import { HardDrive } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../atoms'
import { StatusBadge, type StatusTone } from '../StatusBadge'
import type { DriveConnection, DriveState } from '@/shared/types/recordings'

const outline = 'border-line-strong px-4 text-body-1 text-fg-slate'

const BADGE: Record<DriveState, { tone: StatusTone; key: string }> = {
  connected: { tone: 'success', key: 'recordings.drive.connected' },
  expired: { tone: 'warning', key: 'recordings.drive.expired' },
  error: { tone: 'error', key: 'recordings.drive.error' },
  disconnected: { tone: 'warning', key: 'recordings.drive.notConnected' },
}

export interface DriveConnectionCardProps {
  drive: DriveConnection
  /** Admins manage the connection; everyone else sees its state. */
  canManage?: boolean
  onChangeFolder: () => void
  onDisconnect: () => void
  onConnect: () => void
  /** A Drive action is running: the buttons wait. */
  busy?: boolean
}

/** Google Drive destination for finished recordings: account → folder, change or disconnect. */
export function DriveConnectionCard({
  drive,
  canManage = true,
  onChangeFolder,
  onDisconnect,
  onConnect,
  busy = false,
}: DriveConnectionCardProps) {
  const { t } = useTranslation()
  const state = drive.state ?? (drive.connected ? 'connected' : 'disconnected')
  const badge = BADGE[state]
  // Expired / Error: the admin re-authorizes (SRS §8.1).
  const reconnect = state === 'expired' || state === 'error'

  return (
    <section className="flex flex-wrap items-center gap-4 rounded-24 border border-line-strong bg-surface px-5 py-8">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-12 bg-background text-brand-to">
        <HardDrive aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-body-2 text-fg-default">
          {t(drive.connected ? 'recordings.drive.connectedTitle' : 'recordings.drive.title')}
        </h3>
        <p className="mt-1 text-body-3 break-words text-fg-slate">
          {drive.connected ? (
            <>
              {drive.account} <span aria-hidden="true">→</span>
              <span className="sr-only">{t('recordings.drive.into')}</span> {drive.folder}
            </>
          ) : (
            t('recordings.drive.pendingHint')
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge tone={badge.tone}>{t(badge.key)}</StatusBadge>
        {canManage &&
          (drive.connected ? (
            <>
              <Button
                variant="neutral"
                size="md"
                className={outline}
                disabled={busy}
                onClick={onChangeFolder}
              >
                {t('recordings.drive.changeFolder')}
              </Button>
              <Button
                variant="neutral"
                size="md"
                className={outline}
                disabled={busy}
                onClick={onDisconnect}
              >
                {t('recordings.drive.disconnect')}
              </Button>
            </>
          ) : (
            <Button size="md" className="px-4 text-body-1" disabled={busy} onClick={onConnect}>
              {t(reconnect ? 'recordings.drive.reconnect' : 'recordings.drive.connect')}
            </Button>
          ))}
      </div>
    </section>
  )
}
