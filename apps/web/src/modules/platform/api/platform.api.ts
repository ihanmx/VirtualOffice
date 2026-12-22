import { z } from 'zod'
import { ApiClient } from '@/services/api'

/** Companies on the platform (docs/api/backend/07-API-REFERENCE.md, "Platform administration"). */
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

const meter = z.object({ used: z.coerce.number(), limit: z.coerce.number().nullable() })

/** One company with its people, plan and usage: counts only, never its content. */
const organizationDetailSchema = platformOrganizationSchema.extend({
  slug: z.string().nullish(),
  min_attendance_percent: z.number().nullish(),
  rules: z.record(z.string(), z.unknown()).nullish().catch(null),
  admins: z
    .array(z.object({ name: z.string().nullish(), phone: z.string().nullish() }))
    .default([]),
  /** How many members have each status, e.g. `{ active: 12 }` (an empty list when none). */
  members: z.record(z.string(), z.coerce.number()).catch({}),
  subscription: z
    .object({
      plan: z.string(),
      status: z.string(),
      seats: z.number().nullish(),
      trial_ends_at: z.string().nullish(),
      current_period_end: z.string().nullish(),
    })
    .nullish(),
  usage: z
    .object({
      seats: meter,
      workspaces: meter,
      rooms: meter,
      storage_bytes: meter,
      guest_minutes: meter,
    })
    .nullish(),
  /** State of the company's Google Drive connection; null = never connected. */
  drive: z.string().nullish(),
})
export type OrganizationDetail = z.infer<typeof organizationDetailSchema>

export interface NewOrganization {
  name: string
  slug?: string
  timezone: string
  admin: { name: string; phone: string }
}

const ORGANIZATIONS = '/platform/organizations'
const organizationPath = (id: string, action = '') =>
  `${ORGANIZATIONS}/${encodeURIComponent(id)}${action}`

const schema = platformOrganizationSchema

export const platformKeys = {
  all: ['platform'] as const,
  organizations: ['platform', 'organizations'] as const,
  byStatus: (status: OrganizationStatus) => [...platformKeys.organizations, status] as const,
  detail: (id: string) => [...platformKeys.organizations, 'detail', id] as const,
  overview: ['platform', 'overview'] as const,
  plans: ['platform', 'plans'] as const,
  messages: ['platform', 'messages'] as const,
  auditLogs: ['platform', 'audit-logs'] as const,
  supportAccess: ['platform', 'support-access'] as const,
  settings: ['platform', 'settings'] as const,
  site: ['platform', 'site'] as const,
}

export const platformApi = {
  organizations(status: OrganizationStatus): Promise<PlatformOrganization[]> {
    return ApiClient.getAll(ORGANIZATIONS, { params: { status }, schema })
  },

  organization(id: string): Promise<OrganizationDetail> {
    return ApiClient.get(organizationPath(id), { schema: organizationDetailSchema })
  },

  /** A company with its first admin, who chooses a password with an SMS code. */
  create(body: NewOrganization): Promise<PlatformOrganization> {
    return ApiClient.post(ORGANIZATIONS, body, { schema })
  },

  /** Pending or rejected → active: the company can sign in. */
  approve(id: string): Promise<PlatformOrganization> {
    return ApiClient.post(organizationPath(id, '/approve'), undefined, { schema })
  },

  reject(id: string, reason: string): Promise<PlatformOrganization> {
    return ApiClient.post(organizationPath(id, '/reject'), { reason }, { schema })
  },

  /** Active → suspended: nobody in the company can use it until it is reactivated. */
  suspend(id: string, reason: string): Promise<PlatformOrganization> {
    return ApiClient.post(organizationPath(id, '/suspend'), { reason }, { schema })
  },

  reactivate(id: string): Promise<PlatformOrganization> {
    return ApiClient.post(organizationPath(id, '/reactivate'), undefined, { schema })
  },
}
