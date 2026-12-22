import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import i18n from 'i18next'
import {
  platformApi,
  platformKeys,
  type OrganizationStatus,
  type PlatformOrganization,
} from '../api/platform.api'

/** The backend has no live event for new requests, so the waiting list is checked regularly. */
const PENDING_REFRESH_MS = 60_000

/** Organizations with one status. */
export function useOrganizations(status: OrganizationStatus) {
  const pending = status === 'pending'
  return useQuery({
    queryKey: platformKeys.byStatus(status),
    queryFn: () => platformApi.organizations(status),
    refetchInterval: pending && PENDING_REFRESH_MS,
    refetchOnWindowFocus: pending && 'always',
  })
}

export type ReviewDecision = 'approve' | 'reject'

export interface Review {
  decision: ReviewDecision
  organization: PlatformOrganization
  /** Required to reject. */
  reason: string
}

/** Approve or reject a company. The dialog shows the progress and any error. */
export function useReviewOrganization() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ decision, organization, reason }: Review) =>
      decision === 'approve'
        ? platformApi.approve(organization.id)
        : platformApi.reject(organization.id, reason),
    // The company leaves its old list at once; the lists then reload in the background.
    onSuccess: (_data, { organization }) =>
      queryClient.setQueryData<PlatformOrganization[]>(
        platformKeys.byStatus(organization.status),
        (list) => list?.filter(({ id }) => id !== organization.id),
      ),
    // Also after an error: another admin may have answered first (409).
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: platformKeys.organizations })
    },
    meta: {
      pending: false,
      error: false,
      success: (_data, variables) => {
        const { decision, organization } = variables as Review
        return i18n.t(`feedback.platform.${decision}`, { name: organization.name })
      },
    },
  })
}
