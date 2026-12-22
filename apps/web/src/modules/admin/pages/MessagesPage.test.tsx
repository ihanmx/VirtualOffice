import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { chatApi } from '@/modules/chat'
import { membersApi, type MembershipDto } from '../api/members.api'
import { MessagesPage } from './MessagesPage'

vi.mock('@/modules/auth', () => ({
  useSession: () => ({ organization: { id: 'o1' }, membership: { membershipId: 'm1' } }),
}))
// jsdom has no element scrolling; the thread scrolls to its newest message.
Element.prototype.scrollTo ??= () => {}

const member = (
  id: string,
  name: string,
  status: MembershipDto['status'] = 'active',
): MembershipDto => ({ id, role: 'student', status, user: { id: `u-${id}`, name }, teams: [] })

afterEach(() => {
  vi.restoreAllMocks()
})

it('new message: choosing an active person opens the returned conversation', async () => {
  vi.spyOn(chatApi, 'conversations').mockResolvedValue([
    { id: 'c1', kind: 'general', name: 'general', unread_count: 0 },
  ])
  const messages = vi.spyOn(chatApi, 'messages').mockResolvedValue([])
  const list = vi
    .spyOn(membersApi, 'list')
    .mockResolvedValue([
      member('m1', 'Me Myself'),
      member('m2', 'Nour Khalil'),
      member('m3', 'Gone Person', 'suspended'),
    ])
  const direct = vi.spyOn(chatApi, 'direct').mockResolvedValue({ id: 'c9' })
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter>
        <MessagesPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'New message' }))
  expect(list).toHaveBeenCalledTimes(1)
  const person = await screen.findByRole('button', { name: /Nour Khalil/ })
  expect(screen.queryByText('Me Myself')).not.toBeInTheDocument()
  expect(screen.queryByText('Gone Person')).not.toBeInTheDocument()

  await user.click(person)
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(direct).toHaveBeenCalledWith('m2')
  await waitFor(() => expect(messages).toHaveBeenCalledWith('c9'))
  expect(screen.getByRole('region', { name: 'Nour Khalil' })).toBeInTheDocument()
})
