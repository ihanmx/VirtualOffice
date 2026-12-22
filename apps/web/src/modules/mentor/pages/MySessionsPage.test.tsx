import { QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { format } from 'date-fns'
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import { paths } from '@/app/router/paths'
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

it('joins the room of a session, or just the office when it has none', async () => {
  const session = (id: string, hours: number, room?: { id: string; name: string }) => ({
    id,
    schedule_id: id,
    membership: { id: 'm1', role: 'mentor' },
    room,
    local_date: format(new Date(), 'yyyy-MM-dd'),
    starts_at: new Date(Date.now() + hours * 3_600_000).toISOString(),
    ends_at: new Date(Date.now() + (hours + 1) * 3_600_000).toISOString(),
    state: 'scheduled' as const,
  })
  vi.spyOn(sessionsApi, 'list').mockResolvedValue([
    session('s1', 1, { id: 'r1', name: 'Blue room' }),
    session('s2', 2),
  ])
  vi.spyOn(attendanceApi, 'list').mockResolvedValue([])
  const router = createMemoryRouter(
    [
      { path: paths.mentor.sessions, element: <MySessionsPage /> },
      { path: paths.mentor.office, element: <p>office</p> },
    ],
    { initialEntries: [paths.mentor.sessions] },
  )
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  const user = userEvent.setup()

  await user.click((await screen.findAllByRole('button', { name: 'Join' }))[0]!)
  expect(router.state.location).toMatchObject({ pathname: paths.mentor.office, search: '?room=r1' })

  await act(() => router.navigate(paths.mentor.sessions))
  await user.click((await screen.findAllByRole('button', { name: 'Join' }))[1]!)
  expect(router.state.location).toMatchObject({ pathname: paths.mentor.office, search: '' })
})
