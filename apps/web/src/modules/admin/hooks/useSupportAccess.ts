import { useMutation, useQueryClient } from '@tanstack/react-query'
import i18n from 'i18next'
import { organizationContext } from '@/services/api'
import { usePagedList } from '@/shared/hooks/usePagedList'
import type { SupportAccessDecision } from '@/shared/schema/supportAccess.schema'
import { supportAccessApi } from '../api/supportAccess.api'

const supportAccessKey = () => ['support-access', organizationContext.get()] as const

/** Requests from platform admins to look into this organization. */
export function useSupportAccess() {
  return usePagedList(supportAccessKey(), supportAccessApi.page)
}

/** Requests waiting for this admin's answer (shares the page's request). */
export function usePendingSupportAccess(): number {
  return useSupportAccess().items.filter((grant) => grant.status === 'pending' && !grant.revoked_at)
    .length
}

/** Approve, deny or revoke. The dialog shows the progress and any error. */
export function useDecideSupportAccess() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: SupportAccessDecision }) =>
      supportAccessApi.decide(id, decision),
    // Also after an error: the request may have been withdrawn meanwhile (409).
    onSettled: () => void queryClient.invalidateQueries({ queryKey: supportAccessKey() }),
    meta: {
      pending: false,
      error: false,
      success: (_data, variables) =>
        i18n.t(
          `feedback.supportAccess.${(variables as { decision: SupportAccessDecision }).decision}`,
        ),
    },
  })
}
