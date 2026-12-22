import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { attendanceApi } from '@/modules/attendance'
import { sessionsApi } from '@/modules/schedule'
import { MySessionsPage } from './MySessionsPage'

vi.mock('@/modules/auth', () => ({
  useSession: () => ({
    organization: { id: 'o1', name: 'Acme', timezone: 'UTC' },
    membership: { membershipId: 'm1' },
  }),
}))

afterEach(() => {
  vi.restoreAllMocks()
})

it('opens the details of a session with its room, loading them only then', async () => {
  const session = {
    id: 's1',
    schedule_id: 'sc1',
    membership: { id: 'm1', role: 'mentor' },
    local_date: '2026-12-20',
    starts_at: '2026-12-20T18:00:00Z',
    ends_at: '2026-12-20T20:00:00Z',
    timezone: 'UTC',
    policy: { name: 'Evening class' },
    state: 'scheduled' as const,
  }
  vi.spyOn(sessionsApi, 'list').mockResolvedValue([session])
  vi.spyOn(attendanceApi, 'list').mockResolvedValue([])
  const get = vi.spyOn(sessionsApi, 'get').mockResolvedValue({
    ...session,
    room: { id: 'r1', name: 'Blue room' },
    recordings: [],
  })
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter>
        <MySessionsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )

  const details = await screen.findByRole('button', { name: 'Details' })
  expect(get).not.toHaveBeenCalled()
  await userEvent.setup().click(details)

  const dialog = within(screen.getByRole('dialog', { name: 'Evening class' }))
  expect(await dialog.findByText('Blue room')).toBeInTheDocument()
  expect(get).toHaveBeenCalledWith('s1')
})
