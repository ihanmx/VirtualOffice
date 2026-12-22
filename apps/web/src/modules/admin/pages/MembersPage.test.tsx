import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { membersApi, teamsApi, type MembershipDto } from '../api/members.api'
import { MembersPage } from './MembersPage'

vi.mock('@/modules/auth', () => ({
  useSession: () => ({ organization: { name: 'Acme' }, membership: { membershipId: 'me' } }),
}))

const member = (id: string, name: string): MembershipDto => ({
  id,
  role: 'admin',
  status: 'active',
  user: { id, name },
  teams: [],
})

beforeEach(() => {
  vi.spyOn(membersApi, 'list').mockResolvedValue([member('me', 'Nour'), member('m2', 'Omar')])
  vi.spyOn(membersApi, 'presence').mockResolvedValue([])
  vi.spyOn(teamsApi, 'list').mockResolvedValue([])
})
afterEach(() => {
  vi.restoreAllMocks()
})

function renderPage() {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter>
        <MembersPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

const row = async (name: string) =>
  within(await screen.findByRole('row', { name: new RegExp(name) }))

it('suspends a member with the reason', async () => {
  const update = vi.spyOn(membersApi, 'update').mockResolvedValue(member('m2', 'Omar'))
  const user = renderPage()
  await user.click((await row('Omar')).getByRole('button', { name: 'Suspend' }))
  const dialog = within(screen.getByRole('dialog'))
  await user.type(dialog.getByLabelText('Reason (optional)'), 'Left the course')
  await user.click(dialog.getByRole('button', { name: 'Suspend' }))
  await waitFor(() =>
    expect(update).toHaveBeenCalledWith('m2', { status: 'suspended', reason: 'Left the course' }),
  )
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
})

it('offers no status change on your own row', async () => {
  renderPage()
  const own = await row('Nour')
  expect(own.queryByRole('button', { name: 'Suspend' })).not.toBeInTheDocument()
  expect(own.queryByRole('button', { name: 'Deactivate' })).not.toBeInTheDocument()
})
