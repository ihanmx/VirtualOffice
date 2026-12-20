import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { useSession } from '@/modules/auth'
import { ApiClient, organizationContext } from '@/services/api'

/** `GET /orgs/{org}/mentorship`: the caller's teams, their mentors (students) or students (mentors). */
const person = z.object({ id: z.string(), name: z.string() }).loose()
const mentorshipSchema = z.object({
  teams: z.array(z.object({ id: z.string(), name: z.string() }).loose()).default([]),
  mentors: z.array(person).default([]),
  students: z.array(person).default([]),
})

export type Mentorship = z.infer<typeof mentorshipSchema>

export function useMentorship() {
  const { organization } = useSession()
  return useQuery({
    queryKey: ['mentorship', organization?.id],
    queryFn: () =>
      ApiClient.get(organizationContext.path('/mentorship'), { schema: mentorshipSchema }),
    enabled: !!organization,
  })
}
