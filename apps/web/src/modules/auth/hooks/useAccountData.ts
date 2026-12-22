import { useMutation } from '@tanstack/react-query'
import { downloadBlob, exportFilename } from '@/shared/utils/export'
import { authApi } from '../api/auth.api'
import { useLeaveSession } from './useLeaveSession'
import { useSession } from './useSession'

/** Your own data: download a copy, or delete the account. */
export function useAccountData() {
  const { user } = useSession()
  const leave = useLeaveSession()

  const download = useMutation({
    mutationFn: authApi.exportData,
    onSuccess: (data) =>
      downloadBlob(
        new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
        `${exportFilename('my-data')}.json`,
      ),
    // The button spins meanwhile.
    meta: { pending: false, success: 'feedback.account.dataDownloaded' },
  })

  const remove = useMutation({
    mutationFn: authApi.deleteAccount,
    onSuccess: leave,
    // The dialog's button spins and the dialog shows any error.
    meta: { pending: false, error: false, success: 'feedback.account.deleted' },
  })

  return {
    download,
    remove,
    /** Platform admins are removed on the server only. */
    canDelete: !!user && !user.isPlatformAdmin,
  }
}
