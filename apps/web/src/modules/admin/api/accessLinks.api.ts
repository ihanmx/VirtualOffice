import { z } from 'zod'
import { paths } from '@/app/router/paths'
import { ApiClient, organizationContext } from '@/services/api'

/** Access links (docs/api/backend/07-API-REFERENCE.md, "Guests and access links"). */
export const accessLinkDtoSchema = z
  .object({
    id: z.string(),
    type: z.enum(['private', 'guest', 'invite', 'passwordless']),
    label: z.string().nullish(),
    phone: z.string().nullish(),
    /** Passwordless links: the member they sign in. */
    user: z.object({ name: z.string() }).loose().nullish(),
    room: z.object({ id: z.string(), name: z.string() }).loose().nullish(),
    max_uses: z.number().nullish(),
    /** Guest links: host approval and what guests may use (to make a replacement link). */
    requires_approval: z.boolean().nullish(),
    permissions: z
      .object({
        microphone: z.boolean(),
        camera: z.boolean(),
        screen_share: z.boolean(),
        chat: z.boolean(),
      })
      .nullish()
      .catch(null),
    // A link just created answers `null` here.
    uses_count: z
      .number()
      .nullish()
      .transform((count) => count ?? 0),
    status: z.enum(['active', 'used', 'expired', 'revoked']).catch('expired'),
    expires_at: z.string().nullish(),
    created_at: z.string().nullish(),
  })
  .loose()

/**
 * The link itself is in `meta`, only in the create answer. Its `url` points at the API's host, so
 * the address is built from the `token` on this web app (`/l/:token`). Passwordless links come
 * back with an empty `meta` (no token), so `url` is null for them.
 */
const createdMetaSchema = z
  .object({ token: z.string().optional(), url: z.string().optional() })
  .loose()
  .nullish()
  .catch(null)
  .transform((meta) => ({
    url: meta?.token
      ? `${window.location.origin}${paths.link.replace(':token', encodeURIComponent(meta.token))}`
      : (meta?.url ?? null),
  }))

export type AccessLinkDto = z.infer<typeof accessLinkDtoSchema>

export type AccessLinkInput =
  | {
      type: 'private' | 'guest'
      room_id: string | null
      expires_at: string | null
      max_uses?: number | null
      requires_approval?: boolean
      permissions?: { microphone: boolean; camera: boolean; screen_share: boolean; chat: boolean }
    }
  | { type: 'invite'; name: string; phone: string; role: 'admin' | 'mentor' | 'student' }
  | { type: 'passwordless'; membership_id: string; expires_in_minutes: number }

export const accessLinksKeys = {
  all: ['access-links'] as const,
  list: () => [...accessLinksKeys.all, organizationContext.get()] as const,
}

export const accessLinksApi = {
  list(): Promise<AccessLinkDto[]> {
    return ApiClient.getAll(organizationContext.path('/access-links'), {
      schema: accessLinkDtoSchema,
    })
  },
  create(link: AccessLinkInput): Promise<{ data: AccessLinkDto; meta: { url: string | null } }> {
    return ApiClient.postWithMeta(organizationContext.path('/access-links'), link, {
      schema: accessLinkDtoSchema,
      meta: createdMetaSchema,
    })
  },
  revoke(id: string): Promise<AccessLinkDto> {
    return ApiClient.delete(organizationContext.path(`/access-links/${encodeURIComponent(id)}`), {
      schema: accessLinkDtoSchema,
    })
  },
}
