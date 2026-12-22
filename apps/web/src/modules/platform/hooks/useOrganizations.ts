import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import i18n from 'i18next'
import {
  platformApi,
  platformKeys,
  type OrganizationDetail,
  type OrganizationStatus,
  type PlatformOrganization,
} from '../api/platform.api'

/** The backend has no live event for platform admins, so what waits is checked regularly. */
export const WAITING_REFRESH_MS = 60_000

/** Organizations with one status. */
export function useOrganizations(status: OrganizationStatus) {
  const pending = status === 'pending'
  return useQuery({
    queryKey: platformKeys.byStatus(status),
    queryFn: () => platformApi.organizations(status),
    refetchInterval: pending && WAITING_REFRESH_MS,
    refetchOnWindowFocus: pending && 'always',
  })
}

/** One organization with its admins, plan and usage. */
export function useOrganization(id: string) {
  return useQuery({
    queryKey: platformKeys.detail(id),
    queryFn: () => platformApi.organization(id),
  })
}

export type ReviewDecision = 'approve' | 'reject' | 'suspend' | 'reactivate'

/** Decisions that must say why. */
export const needsReason = (decision: ReviewDecision): decision is 'reject' | 'suspend' =>
  decision === 'reject' || decision === 'suspend'

/** What a platform admin can decide about a company, by its status. */
export const DECISIONS: Record<OrganizationStatus, ReviewDecision[]> = {
  pending: ['reject', 'approve'],
  // A rejected company can still be approved later.
  rejected: ['approve'],
  active: ['suspend'],
  suspended: ['reactivate'],
}

export interface Review {
  decision: ReviewDecision
  organization: PlatformOrganization
  /** Required to reject and to suspend. */
  reason: string
}

/** Approve, reject, suspend or reactivate a company. The dialog shows the progress and errors. */
export function useReviewOrganization() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ decision, organization: { id }, reason }: Review) =>
      needsReason(decision) ? platformApi[decision](id, reason) : platformApi[decision](id),
    // The company leaves its old list at once; the lists then reload in the background.
    onSuccess: (saved, { organization }) => {
      queryClient.setQueryData<PlatformOrganization[]>(
        platformKeys.byStatus(organization.status),
        (list) => list?.filter(({ id }) => id !== organization.id),
      )
      queryClient.setQueryData<OrganizationDetail>(
        platformKeys.detail(organization.id),
        (detail) => detail && { ...detail, ...saved },
      )
    },
    // Also after an error: another admin may have answered first (409).
    onSettled: () => {
      for (const queryKey of [
        platformKeys.organizations,
        platformKeys.overview,
        platformKeys.auditLogs,
      ])
        void queryClient.invalidateQueries({ queryKey })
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

/** Create a company with its first admin. The dialog shows the progress and any error. */
export function useCreateOrganization() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: platformApi.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: platformKeys.organizations })
      void queryClient.invalidateQueries({ queryKey: platformKeys.overview })
    },
    meta: {
      pending: false,
      error: false,
      success: (data) =>
        i18n.t('feedback.platform.created', { name: (data as PlatformOrganization).name }),
    },
  })
}
