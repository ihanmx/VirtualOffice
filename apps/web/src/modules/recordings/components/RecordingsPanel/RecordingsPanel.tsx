import { useState } from 'react'
import { PageSkeleton } from '@/shared/components/molecules'
import { RecordingsView } from '@/shared/components/organisms'
import { useRecordings } from '../../hooks/useRecordings'
import { ChangeFolderDialog } from '../ChangeFolderDialog/ChangeFolderDialog'

/** The Recordings page for every role: live recordings + Drive connection (SRS §8). */
export function RecordingsPanel() {
  const { recordings, drive, canManage, retry, connect, setFolder, disconnect, remove } =
    useRecordings()
  const [changingFolder, setChangingFolder] = useState(false)

  if (recordings.isLoading) return <PageSkeleton header layout="table" />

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
