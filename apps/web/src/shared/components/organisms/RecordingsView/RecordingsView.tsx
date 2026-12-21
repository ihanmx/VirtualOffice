import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { DriveConnection, Recording } from '@/shared/types/recordings'
import { Alert, ConfirmDialog, DriveConnectionCard, PageHeader } from '../../molecules'
import { RecordingsTable } from '../RecordingsTable'

export interface RecordingsViewProps {
  /** Undefined while loading. */
  drive?: DriveConnection
  recordings: Recording[]
  /** Drive settings and manual retry (admins). Others see the state only. */
  canManage: boolean
  onRetry?: (recording: Recording) => void
  /** Delete a recording (admins); asks first. */
  onDelete?: (recording: Recording) => void
  onConnect: () => void
  onChangeFolder: () => void
  onDisconnect: () => void
  /** A Drive action is running (buttons wait). */
  busy?: boolean
  /** Why the last Drive action failed (e.g. Google Drive not configured on the server). */
  error?: string | null
}

/**
 * Recordings page body, the same for every role: Drive connection, upload states, disconnect confirm.
 * Recordings are never public by default; they go to the organization's Drive folder (SRS §8).
 */
export function RecordingsView({
  drive,
  recordings,
  canManage,
  onRetry,
  onDelete,
  onConnect,
  onChangeFolder,
  onDisconnect,
  busy,
  error,
}: RecordingsViewProps) {
  const { t } = useTranslation()
  const [confirmDisconnect, setConfirmDisconnect] = useState(false)
  const [deleting, setDeleting] = useState<Recording | null>(null)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('recordings.title')} subtitle={t('recordings.subtitle')} />

      {drive && (
        <DriveConnectionCard
          drive={drive}
          canManage={canManage}
          onChangeFolder={onChangeFolder}
          onDisconnect={() => setConfirmDisconnect(true)}
          onConnect={onConnect}
          busy={busy}
        />
      )}
      {error && <Alert tone="error">{error}</Alert>}

      <section className="rounded-24 border border-line-strong bg-surface p-4 sm:p-5">
        <RecordingsTable
          recordings={recordings}
          onRetry={canManage ? onRetry : undefined}
          onDelete={canManage && onDelete ? setDeleting : undefined}
        />
      </section>

      <ConfirmDialog
        open={confirmDisconnect}
        onOpenChange={setConfirmDisconnect}
        tone="danger"
        title={t('recordings.disconnectDialog.title')}
        description={t('recordings.disconnectDialog.description')}
        cancelLabel={t('recordings.disconnectDialog.keep')}
        confirmLabel={t('recordings.drive.disconnect')}
        onConfirm={onDisconnect}
      />
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        tone="danger"
        title={t('recordings.deleteDialog.title', { name: deleting?.title ?? '' })}
        description={t('recordings.deleteDialog.description')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('recordings.delete')}
        onConfirm={() => deleting && onDelete?.(deleting)}
      />
    </div>
  )
}
