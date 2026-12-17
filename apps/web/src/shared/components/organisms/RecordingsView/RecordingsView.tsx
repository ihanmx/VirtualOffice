import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { DriveConnection, Recording } from '@/shared/types/recordings'
import { ConfirmDialog, DriveConnectionCard, PageHeader } from '../../molecules'
import { RecordingsTable } from '../RecordingsTable'

export interface RecordingsViewProps {
  drive: DriveConnection
  recordings: Recording[]
}

/**
 * Recordings page body, the same for every role: Drive connection, upload states, disconnect confirm.
 * Recordings are never public by default; they go to the organization's Drive folder (SRS §8).
 */
export function RecordingsView({
  drive: initialDrive,
  recordings: initialRecordings,
}: RecordingsViewProps) {
  const { t } = useTranslation()
  const [drive, setDrive] = useState(initialDrive)
  const [recordings, setRecordings] = useState(initialRecordings)
  const [confirmDisconnect, setConfirmDisconnect] = useState(false)

  // TODO(api): re-queue the upload on the server.
  const retry = useCallback(
    (recording: Recording) =>
      setRecordings((current) =>
        current.map((r) =>
          r.id === recording.id ? { ...r, upload: { state: 'uploading', progress: 0 } } : r,
        ),
      ),
    [],
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('recordings.title')} subtitle={t('recordings.subtitle')} />

      <DriveConnectionCard
        drive={drive}
        // TODO(api): open the Google Drive folder picker (OAuth) to choose another folder.
        onChangeFolder={() => undefined}
        onDisconnect={() => setConfirmDisconnect(true)}
        // TODO(api): start the Google OAuth connect flow.
        onConnect={() => setDrive((current) => ({ ...current, connected: true }))}
      />

      <section className="rounded-24 border border-line-strong bg-surface p-4 sm:p-5">
        <RecordingsTable recordings={recordings} onRetry={retry} />
      </section>

      <ConfirmDialog
        open={confirmDisconnect}
        onOpenChange={setConfirmDisconnect}
        tone="danger"
        title={t('recordings.disconnectDialog.title')}
        description={t('recordings.disconnectDialog.description')}
        cancelLabel={t('recordings.disconnectDialog.keep')}
        confirmLabel={t('recordings.drive.disconnect')}
        // TODO(api): revoke the Drive connection; new recordings wait as Pending.
        onConfirm={() => setDrive((current) => ({ ...current, connected: false }))}
      />
    </div>
  )
}
