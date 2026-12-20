import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'

/** Access links (docs/api/backend/07-API-REFERENCE.md, "Guests and access links"). */
export const accessLinkDtoSchema = z
  .object({
    id: z.string(),
    type: z.enum(['private', 'guest', 'invite', 'passwordless']),
    label: z.string().nullish(),
    phone: z.string().nullish(),
    room: z.object({ id: z.string(), name: z.string() }).loose().nullish(),
    max_uses: z.number().nullish(),
    uses_count: z.number().default(0),
    status: z.enum(['active', 'used', 'expired', 'revoked']).catch('expired'),
    expires_at: z.string().nullish(),
    created_at: z.string().nullish(),
  })
  .loose()

/** The link itself is in `meta`, only in the create answer. */
const createdMetaSchema = z.object({ token: z.string(), url: z.string() }).loose()

export type AccessLinkDto = z.infer<typeof accessLinkDtoSchema>

export interface AccessLinkInput {
  type: 'private' | 'guest'
  room_id: string | null
  expires_at: string | null
  max_uses?: number | null
  requires_approval?: boolean
  permissions?: { microphone: boolean; camera: boolean; screen_share: boolean; chat: boolean }
}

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
  create(link: AccessLinkInput): Promise<{ data: AccessLinkDto; meta: { url: string } }> {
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
