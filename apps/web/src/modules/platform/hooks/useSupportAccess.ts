import { useMutation, useQueryClient } from '@tanstack/react-query'
import { usePagedList } from '@/shared/hooks/usePagedList'
import type { SupportAccessDecision } from '@/shared/schema/supportAccess.schema'
import { platformKeys } from '../api/platform.api'
import { supportAccessApi } from '../api/supportAccess.api'

/** Companies answer in their own dashboard: look for the answer while the page is open. */
const REFRESH_MS = 60_000

/** Support access requests, of every company or of one. */
export function useSupportAccess(organizationId: string | null) {
  return usePagedList(
    [...platformKeys.supportAccess, organizationId],
    (page) => supportAccessApi.page(organizationId, page),
    { refetchInterval: REFRESH_MS },
  )
}

/** Ask a company for access, withdraw the request, or end the access. Dialogs show the progress. */
export function useSupportAccessActions() {
  const queryClient = useQueryClient()
  const onSettled = () => {
    void queryClient.invalidateQueries({ queryKey: platformKeys.supportAccess })
    void queryClient.invalidateQueries({ queryKey: platformKeys.auditLogs })
  }
  const request = useMutation({
    mutationFn: supportAccessApi.request,
    onSettled,
    meta: { pending: false, error: false, success: 'feedback.platform.supportRequested' },
  })
  const end = useMutation({
    // Withdrawing a waiting request and ending running access are the same call.
    mutationFn: ({ id }: { id: string; decision: SupportAccessDecision }) =>
      supportAccessApi.end(id),
    onSettled,
    meta: { pending: false, error: false, success: 'feedback.platform.supportEnded' },
  })
  return { request, end }
}
