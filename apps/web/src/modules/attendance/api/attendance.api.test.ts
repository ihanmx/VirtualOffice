import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { handlers } from '@/mocks/handlers'
import { MOCK_PASSWORD } from '@/mocks/server/accounts'
import { resetToday, startLiveSessionMinutesAgo } from '@/mocks/server/attendance/store'
import { mockServer } from '@/mocks/server/sessions'
import { authApi } from '@/modules/auth/api/auth.api'
import { ApiError, organizationContext } from '@/services/api'
import { attendanceApi } from './attendance.api'

// The browser flow against the mock backend (cookie mode), as one member after another.
const server = setupServer(...handlers)
const PHONES = { admin: '+201001234561', mentor: '+201001234562', student: '+201001234563' }

async function signInAs(who: keyof typeof PHONES) {
  mockServer.endSession()
  await authApi.signIn({ phone: PHONES[who], password: MOCK_PASSWORD })
  organizationContext.set('org-hq')
}

const failure = (promise: Promise<unknown>) =>
  promise.then(
    () => null,
    (e: unknown) => e as ApiError,
  )

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
beforeEach(() => resetToday('org-hq', Date.now()))
afterEach(() => {
  mockServer.endSession()
  organizationContext.set(null)
})
afterAll(() => server.close())

describe('attendance against the mock backend', () => {
  it('turns a student’s join into a Late row the admin sees, then the admin corrects it', async () => {
    // The session started 15 min ago, grace is 10 → joining now is Late, 5 min counted.
    startLiveSessionMinutesAgo('org-hq', 15, Date.now())

    await signInAs('student')
    expect(await attendanceApi.join()).toEqual({ tracking: true, heartbeat_seconds: 30 })
    await attendanceApi.heartbeat()

    await signInAs('admin')
    const rows = await attendanceApi.list({})
    const nour = rows.find((row) => row.member.name === 'Nour Khalil')!
    expect(nour).toMatchObject({ status: 'late', counted_lateness_min: 5, final: false })
    expect(nour.first_join).not.toBeNull()

    const corrected = await attendanceApi.correct(nour.id, {
      status: 'excused',
      reason: 'Approved doctor visit',
    })
    expect(corrected).toMatchObject({
      status: 'excused',
      correction: { reason: 'Approved doctor visit', by: 'Sara Al-Amri' },
    })
  })

  it('a heartbeat without a join today asks to join again (409)', async () => {
    await signInAs('student')
    expect((await failure(attendanceApi.heartbeat()))?.status).toBe(409)
  })

  it('a correction needs a reason', async () => {
    await signInAs('admin')
    const [row] = await attendanceApi.list({})
    const error = await failure(attendanceApi.correct(row!.id, { status: 'excused', reason: 'no' }))
    expect(error?.kind).toBe('validation')
  })

  it('enforces roles and tenants on the server side', async () => {
    await signInAs('student')
    expect((await failure(attendanceApi.list({})))?.kind).toBe('forbidden')

    await signInAs('mentor')
    const rows = await attendanceApi.list({})
    expect(rows.every((row) => row.member.role === 'student')).toBe(true)
    expect(
      (
        await failure(
          attendanceApi.correct(rows[0]!.id, { status: 'onTime', reason: 'Looks fine' }),
        )
      )?.kind,
    ).toBe('forbidden')

    // Another organization's id in the header: not a member → refused.
    organizationContext.set('org-masar')
    expect((await failure(attendanceApi.list({})))?.kind).toBe('forbidden')
  })
})
