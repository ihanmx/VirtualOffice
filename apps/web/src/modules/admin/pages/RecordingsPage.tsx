import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog, PageHeader } from '@/shared/components/molecules'
import { DriveConnectionCard } from '../components/DriveConnectionCard'
import { RecordingsTable } from '../components/RecordingsTable'
import type { Recording } from '../types/admin.types'
import { driveConnection, recordings as recordingMock } from '../utils/recordings.mock'

/**
 * Recordings — source: docs/ui/02-admin-dashboard/Recording(-1).png (mock data).
 * Recordings are never public by default; they go to the organization's Drive folder (SRS §8).
 */
export function RecordingsPage() {
  const { t } = useTranslation()
  const [drive, setDrive] = useState(driveConnection)
  const [recordings, setRecordings] = useState(recordingMock)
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
      <PageHeader title={t('admin.recordings.title')} subtitle={t('admin.students.subtitle')} />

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
        title={t('admin.recordings.disconnectDialog.title')}
        description={t('admin.recordings.disconnectDialog.description')}
        cancelLabel={t('admin.recordings.disconnectDialog.keep')}
        confirmLabel={t('admin.recordings.drive.disconnect')}
        // TODO(api): revoke the Drive connection; new recordings wait as Pending.
        onConfirm={() => setDrive((current) => ({ ...current, connected: false }))}
      />
    </div>
  )
}
