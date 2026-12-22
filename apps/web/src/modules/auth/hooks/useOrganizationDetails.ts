import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'
import { useSession } from './useSession'

/** `GET /orgs/{org}`: name, time zone, status, minimum attendance and rules (any member). */
export const organizationDetailsSchema = z.object({
  id: z.string(),
  name: z.string(),
  timezone: z.string(),
  status: z.string(),
  min_attendance_percent: z.number().default(80),
  rules: z.record(z.string(), z.boolean()).default({}),
  settings: z.union([z.record(z.string(), z.unknown()), z.array(z.unknown())]).optional(),
  ai_transcripts_available: z.boolean().nullish(),
})

export type OrganizationDetails = z.infer<typeof organizationDetailsSchema>

export const organizationKeys = {
  details: (id: string | undefined) => ['organization', id] as const,
}

export function useOrganizationDetails() {
  const { organization } = useSession()
  return useQuery({
    queryKey: organizationKeys.details(organization?.id),
    queryFn: () => ApiClient.get(organizationContext.path(), { schema: organizationDetailsSchema }),
    enabled: !!organization,
  })
}
