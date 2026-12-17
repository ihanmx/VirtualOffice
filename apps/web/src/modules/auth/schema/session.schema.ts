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

export const membershipSchema = z.object({
  organization: organizationSchema,
  role: z.enum(ROLES),
})

/** `GET /auth/me` — the signed-in user and every organization they belong to. */
export const sessionUserSchema = z.object({
  id,
  name: z.string(),
  phone: z.string().optional(),
  memberships: z.array(membershipSchema),
})
