import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { messagesApi } from '../../api/messages.api'
import { platformApi } from '../../api/platform.api'
import { PlatformNotifications } from './PlatformNotifications'

vi.mock('@/modules/auth', () => ({ useSession: () => ({ user: { id: 'u1' } }) }))

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

it('lists what waits for the platform admin and opens it', async () => {
  vi.spyOn(platformApi, 'organizations').mockResolvedValue([
    { id: 'o1', name: 'Nile', status: 'pending', created_at: '2026-12-20T09:00:00Z' },
  ])
  vi.spyOn(messagesApi, 'page').mockResolvedValue({
    items: [{ id: 'c1', name: 'Mona', message: 'Hello', created_at: '2026-12-21T09:00:00Z' }],
    meta: { open: 1 },
  } as never)
  const router = createMemoryRouter([{ path: '*', element: <PlatformNotifications /> }])
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  const user = userEvent.setup()

  await user.click(await screen.findByRole('button', { name: /2/ }))
  expect(screen.getByRole('button', { name: /Website message from .*Mona/ })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: /Nile.* is waiting for review/ }))
  expect(router.state.location.pathname).toBe('/platform/organizations/o1')
  // Read now: only the message is still counted.
  expect(screen.getByRole('button', { name: /1/ })).toBeInTheDocument()
})
