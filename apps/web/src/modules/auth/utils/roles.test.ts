import { describe, expect, it } from 'vitest'
import { paths } from '@/app/router/paths'
import type { Membership } from '../types/auth.types'
import { homeForRole, pickMembership } from './roles'

const hq: Membership = {
  organization: { id: 'org-hq', name: 'Mentorship HQ', timezone: 'Asia/Riyadh' },
  role: 'mentor',
}
const masar: Membership = {
  organization: { id: 'org-masar', name: 'Masar Bootcamp', timezone: 'Africa/Cairo' },
  role: 'org_admin',
}

describe('homeForRole', () => {
  it.each([
    ['org_admin', paths.admin.overview],
    ['super_admin', paths.admin.overview],
    ['mentor', paths.mentor.home],
    ['student', paths.student.home],
    ['guest', paths.home],
  ] as const)('%s → %s', (role, path) => {
    expect(homeForRole(role)).toBe(path)
  })
})

describe('pickMembership', () => {
  it('uses the stored organization when the user belongs to it', () => {
    expect(pickMembership([hq, masar], 'org-masar')).toBe(masar)
  })

  it('falls back to the first organization for a missing or foreign id', () => {
    expect(pickMembership([hq, masar], null)).toBe(hq)
    expect(pickMembership([hq, masar], 'org-someone-else')).toBe(hq)
  })

  it('returns null without memberships', () => {
    expect(pickMembership([], 'org-hq')).toBeNull()
  })
})
