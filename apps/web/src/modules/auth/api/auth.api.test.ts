import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { handlers } from '@/mocks/handlers'
import { MOCK_PASSWORD } from '@/mocks/server/accounts'
import { mockServer } from '@/mocks/server/sessions'
import { ApiError } from '@/services/api'
import { authApi } from './auth.api'

// Cookie mode (the default): the same flow the browser runs against the mock backend.
const server = setupServer(...handlers)

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => mockServer.endSession())
afterAll(() => server.close())

describe('authApi against the mock backend (cookie mode)', () => {
  it('signs in, reads the session, signs out', async () => {
    expect(await authApi.me()).toBeNull()

    await authApi.signIn({ phone: '+201001234564', password: MOCK_PASSWORD })
    const user = await authApi.me()
    expect(user?.name).toBe('Omar Haddad')
    expect(user?.memberships.map((m) => m.role)).toEqual(['mentor', 'org_admin'])

    await authApi.signOut()
    expect(await authApi.me()).toBeNull()
  })

  it('answers a wrong password and an unknown phone the same way', async () => {
    const attempt = (phone: string) =>
      authApi.signIn({ phone, password: 'wrong-password' }).catch((error: unknown) => error)
    const wrongPassword = (await attempt('+201001234561')) as ApiError
    const unknownPhone = (await attempt('+201009999999')) as ApiError
    expect(wrongPassword).toBeInstanceOf(ApiError)
    expect(wrongPassword.kind).toBe('validation')
    expect(unknownPhone.message).toBe(wrongPassword.message)
  })

  it('reports an unapproved company with its code', async () => {
    const error = await authApi
      .signIn({ phone: '+201001234565', password: MOCK_PASSWORD })
      .catch((e: unknown) => e as ApiError)
    expect(error).toMatchObject({ kind: 'forbidden', code: 'company_pending' })
  })
})
