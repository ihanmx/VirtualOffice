import { z } from 'zod'
import { ApiClient } from '@/services/api'

/** Platform administration (docs/api/backend/07-API-REFERENCE.md, "Platform administration"). */
export const ORGANIZATION_STATUSES = ['pending', 'active', 'rejected', 'suspended'] as const
export type OrganizationStatus = (typeof ORGANIZATION_STATUSES)[number]

const platformOrganizationSchema = z.object({
  id: z.string(),
  name: z.string(),
  timezone: z.string().nullish(),
  status: z.enum(ORGANIZATION_STATUSES),
  created_at: z.string().nullish(),
  /** Team size picked when registering, e.g. "21-50". */
  student_count: z.string().nullish(),
  rejection_reason: z.string().nullish(),
  /** Who registered the company. */
  contact: z.object({ name: z.string().nullish(), phone: z.string().nullish() }).nullish(),
})
export type PlatformOrganization = z.infer<typeof platformOrganizationSchema>

const organizationPath = (id: string, action: string) =>
  `/platform/organizations/${encodeURIComponent(id)}/${action}`

export const platformKeys = {
  organizations: ['platform', 'organizations'] as const,
  byStatus: (status: OrganizationStatus) => [...platformKeys.organizations, status] as const,
}

export const platformApi = {
  organizations(status: OrganizationStatus): Promise<PlatformOrganization[]> {
    return ApiClient.getAll('/platform/organizations', {
      params: { status },
      schema: platformOrganizationSchema,
    })
  },

  /** Pending or rejected → active: the company can sign in. */
  approve(id: string): Promise<PlatformOrganization> {
    return ApiClient.post(organizationPath(id, 'approve'), undefined, {
      schema: platformOrganizationSchema,
    })
  },

  reject(id: string, reason: string): Promise<PlatformOrganization> {
    return ApiClient.post(
      organizationPath(id, 'reject'),
      { reason },
      { schema: platformOrganizationSchema },
    )
  },
}
