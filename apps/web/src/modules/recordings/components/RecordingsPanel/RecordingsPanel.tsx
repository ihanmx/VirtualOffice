import { useState } from 'react'
import { RecordingsView } from '@/shared/components/organisms'
import { useRecordings } from '../../hooks/useRecordings'
import { ChangeFolderDialog } from '../ChangeFolderDialog/ChangeFolderDialog'

/** The Recordings page for every role: live recordings + Drive connection (SRS §8). */
export function RecordingsPanel() {
  const { recordings, drive, canManage, retry, connect, setFolder, disconnect, remove } =
    useRecordings()
  const [changingFolder, setChangingFolder] = useState(false)

  return (
    <>
      <RecordingsView
        drive={drive.data}
        recordings={recordings.data ?? []}
        canManage={canManage}
        onRetry={(recording) => retry.mutate(recording.id)}
        onDelete={(recording) => remove.mutate(recording.id)}
        onConnect={() => connect.mutate()}
        onChangeFolder={() => setChangingFolder(true)}
        onDisconnect={() => disconnect.mutate()}
        busy={connect.isPending || disconnect.isPending}
        error={
          (connect.error ?? setFolder.error ?? disconnect.error ?? retry.error ?? remove.error)
            ?.message ?? null
        }
      />
      {changingFolder && drive.data && (
        <ChangeFolderDialog
          folder={drive.data.folder}
          saving={setFolder.isPending}
          onClose={() => setChangingFolder(false)}
          onSave={(folder) =>
            setFolder.mutate(folder, { onSuccess: () => setChangingFolder(false) })
          }
        />
      )}
    </>
  )
}
