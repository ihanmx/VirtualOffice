import { z } from 'zod'

/** Roles inside an organization (SRS §3). Labels: `roles.<role>`. */
export const ROLES = ['super_admin', 'org_admin', 'mentor', 'student', 'guest'] as const

/** Laravel ids may arrive as numbers; the app uses strings. */
const id = z.union([z.string(), z.number()]).transform(String)

export const organizationSchema = z.object({
  id,
  name: z.string(),
  /** IANA time zone, e.g. "Asia/Riyadh" (SRS §5.3: display in the organization's zone). */
  timezone: z.string(),
})

/** Backend `OrgRole` (docs/api/backend/07-API-REFERENCE.md) → the app's role names. */
const apiRole = z
  .enum(['admin', 'mentor', 'student'])
  .transform((role): (typeof ROLES)[number] => (role === 'admin' ? 'org_admin' : role))

export const membershipSchema = z.object({
  /** Membership id (backend); used to tell your own records from others'. */
  id: z.string().optional(),
  organization: organizationSchema,
  role: apiRole,
  /** `invited` | `active` | `suspended` | `deactivated`; only active ones open a dashboard. */
  status: z.string().default('active'),
})

/** `GET /me` — the signed-in user and every organization they belong to. */
export const sessionUserSchema = z
  .object({
    id,
    name: z.string(),
    phone: z.string().nullish(),
    is_platform_admin: z.boolean().default(false),
    two_factor_enabled: z.boolean().default(false),
    /** The organization requires two-step verification: it can't be turned off. */
    two_factor_required: z.boolean().default(false),
    memberships: z.array(membershipSchema),
  })
  .transform(
    ({ memberships, is_platform_admin, two_factor_enabled, two_factor_required, ...user }) => ({
      ...user,
      isPlatformAdmin: is_platform_admin,
      twoFactorEnabled: two_factor_enabled,
      twoFactorRequired: two_factor_required,
      memberships: memberships
        .filter((membership) => membership.status === 'active')
        .map(({ id, organization, role }) => ({ membershipId: id, organization, role })),
    }),
  )
