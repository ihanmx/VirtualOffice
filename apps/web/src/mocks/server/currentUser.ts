import { env } from '@/config/env'
import { ORGANIZATION_HEADER } from './organizationHeader'
import { mockAccounts, type MockAccount, type MockRole } from './accounts'
import { mockServer } from './sessions'

/**
 * MOCK BACKEND — who is calling, and in which organization (what Laravel's auth + tenant
 * middleware would resolve). Shared by every mock handler.
 */

export const bearerToken = (request: Request) =>
  request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1] ?? null

/** The signed-in account for this request, in the active auth mode. */
export function currentUserId(request: Request): string | null {
  if (env.authMode === 'token') {
    const token = bearerToken(request)
    return token ? mockServer.tokenUserId(token) : null
  }
  return mockServer.sessionUserId()
}

export function currentAccount(request: Request): MockAccount | null {
  const id = currentUserId(request)
  return mockAccounts.find((account) => account.id === id) ?? null
}

/**
 * The organization from `X-Organization-Id` and the caller's role in it, or null when the caller
 * is not a member (SRS §13.2: guessing another organization's id must not work).
 */
export function currentMembership(
  request: Request,
): { account: MockAccount; organizationId: string; role: MockRole } | null {
  const account = currentAccount(request)
  const organizationId = request.headers.get(ORGANIZATION_HEADER)
  const membership = account?.memberships.find((m) => m.organizationId === organizationId)
  return account && membership
    ? { account, organizationId: membership.organizationId, role: membership.role }
    : null
}
