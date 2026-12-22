import { QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import { paths } from '@/app/router/paths'
import '@/config/i18n'
import { notificationsApi } from '../../api/notifications.api'
import { NotificationsBell } from './NotificationsBell'

const live = vi.hoisted(() => ({ send: (_payload: unknown): unknown => undefined }))
vi.mock('@/shared/hooks/useRealtime', () => ({
  useRealtimeNotification: (_id: string, handlers: { onEvent: (payload: unknown) => unknown }) => {
    live.send = handlers.onEvent
  },
}))
vi.mock('@/modules/auth', () => ({
  useSession: () => ({ user: { id: 'u1' }, membership: { role: 'org_admin' } }),
}))

it('a live notification has its text and opens its page, whatever the event looks like', async () => {
  const list = vi.spyOn(notificationsApi, 'list').mockResolvedValue([])
  vi.spyOn(notificationsApi, 'markRead').mockResolvedValue()
  const router = createMemoryRouter([{ path: '*', element: <NotificationsBell /> }])
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  await vi.waitFor(() => expect(list).toHaveBeenCalledTimes(1))

  list.mockResolvedValue([
    {
      id: 'n1',
      subjectId: 'g1',
      data: { kind: 'guest.waiting', ...{ guest: 'Omar', room: 'Lobby', link: '' } },
      read_at: null,
      created_at: new Date().toISOString(),
    },
  ])
  await act(async () => {
    await live.send({ id: 'n1', type: 'App\\Notifications\\Anything', kind: 'guest' })
  })
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /1/ }))
  await user.click(screen.getByRole('button', { name: /Omar is waiting to come in/ }))
  expect(router.state.location.pathname).toBe(paths.admin.office)
})
