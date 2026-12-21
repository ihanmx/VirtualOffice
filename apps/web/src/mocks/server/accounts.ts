/**
 * MOCK BACKEND DATA — demo accounts for signing in before the Laravel API exists.
 * Listed in docs/api/auth-contract.md ("Testing without the backend"). All passwords: password123
 */

export type MockRole = 'super_admin' | 'org_admin' | 'mentor' | 'student' | 'guest'

export interface MockOrganization {
  id: string
  name: string
  timezone: string
}

export interface MockAccount {
  id: string
  name: string
  /** E.164, as the sign-in form sends it. */
  phone: string
  password: string
  /** `active` signs in; the others answer like an unapproved company (SRS §4, register flow). */
  status: 'active' | 'company_pending' | 'company_rejected'
  memberships: { organizationId: string; role: MockRole }[]
}

export const mockOrganizations: MockOrganization[] = [
  { id: 'org-hq', name: 'Mentorship HQ', timezone: 'Asia/Riyadh' },
  { id: 'org-masar', name: 'Masar Bootcamp', timezone: 'Africa/Cairo' },
]

export const MOCK_PASSWORD = 'password123'

export const mockAccounts: MockAccount[] = [
  {
    id: 'u-admin',
    name: 'Sara Al-Amri',
    phone: '+201001234561',
    password: MOCK_PASSWORD,
    status: 'active',
    memberships: [{ organizationId: 'org-hq', role: 'org_admin' }],
  },
  {
    id: 'u-mentor',
    name: 'Yusuf Adel',
    phone: '+201001234562',
    password: MOCK_PASSWORD,
    status: 'active',
    memberships: [{ organizationId: 'org-hq', role: 'mentor' }],
  },
  {
    id: 'u-student',
    name: 'Nour Khalil',
    phone: '+201001234563',
    password: MOCK_PASSWORD,
    status: 'active',
    memberships: [{ organizationId: 'org-hq', role: 'student' }],
  },
  {
    // Two organizations with different roles: tests the organization switcher.
    id: 'u-multi',
    name: 'Omar Haddad',
    phone: '+201001234564',
    password: MOCK_PASSWORD,
    status: 'active',
    memberships: [
      { organizationId: 'org-hq', role: 'mentor' },
      { organizationId: 'org-masar', role: 'org_admin' },
    ],
  },
  {
    id: 'u-pending',
    name: 'Layla Mansour',
    phone: '+201001234565',
    password: MOCK_PASSWORD,
    status: 'company_pending',
    memberships: [],
  },
  {
    id: 'u-rejected',
    name: 'Karim Saeed',
    phone: '+201001234566',
    password: MOCK_PASSWORD,
    status: 'company_rejected',
    memberships: [],
  },
]

/** `GET /me` body for an account (backend shape: docs/api/backend/07-API-REFERENCE.md). */
export function toSessionUser(account: MockAccount) {
  return {
    id: account.id,
    name: account.name,
    phone: account.phone,
    memberships: account.memberships.map(({ organizationId, role }) => ({
      organization: mockOrganizations.find((org) => org.id === organizationId)!,
      role: role === 'org_admin' ? 'admin' : role,
      status: 'active',
    })),
  }
}
