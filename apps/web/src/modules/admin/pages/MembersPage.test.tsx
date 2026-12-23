import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { ApiError } from '@/services/api'
import { membersApi, teamsApi, type MembershipDto } from '../api/members.api'
import { MembersPage } from './MembersPage'

Element.prototype.scrollIntoView ??= () => {}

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

/** Opens the form and fills it for Sara, a mentor of the Frontend team. */
async function fillInvite(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'Add member' }))
  const dialog = within(screen.getByRole('dialog'))
  // By keyboard: jsdom has no pointer capture, which Radix selects need for the mouse.
  const pick = async (field: string, option: string) => {
    dialog.getByRole('combobox', { name: field }).focus()
    await user.keyboard('{Enter}')
    ;(await screen.findByRole('option', { name: option })).focus()
    await user.keyboard('{Enter}')
  }
  await user.type(dialog.getByLabelText('Name'), 'Sara')
  await user.type(dialog.getByLabelText('Phone number'), '10 5555 0101')
  await pick('Role', 'Mentor')
  await pick('Team (optional)', 'Frontend')
  await user.click(dialog.getByRole('button', { name: 'Add member' }))
}

const refused = (message: string, errors?: Record<string, string[]>) =>
  new ApiError({ message, status: 422, kind: 'validation', errors })

it('adds a member with a name, a clean phone number, a role and a team', async () => {
  vi.mocked(teamsApi.list).mockResolvedValue([{ id: 't1', name: 'Frontend' }])
  const add = vi.spyOn(membersApi, 'add').mockResolvedValue(member('m3', 'Sara'))
  const change = vi.spyOn(teamsApi, 'change').mockResolvedValue({ id: 't1', name: 'Frontend' })
  await fillInvite(renderPage())
  await waitFor(() =>
    expect(add).toHaveBeenCalledWith({ name: 'Sara', phone: '+201055550101', role: 'mentor' }),
  )
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(change).toHaveBeenCalledWith('t1', { add: ['m3'], remove: [] })
}, 20_000)

it.each([
  ['under the phone', refused('Invalid.', { phone: ['Already in this organization.'] })],
  ['above the form', refused('Already in this organization.')],
])(
  'keeps the form open with the reason %s when the server refuses',
  async (_place, error) => {
    vi.mocked(teamsApi.list).mockResolvedValue([{ id: 't1', name: 'Frontend' }])
    vi.spyOn(membersApi, 'add').mockRejectedValue(error)
    const change = vi.spyOn(teamsApi, 'change')
    await fillInvite(renderPage())
    expect(await screen.findByText('Already in this organization.')).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveValue('Sara')
    expect(change).not.toHaveBeenCalled()
  },
  20_000,
)

it('adds several people from a list and keeps only those the server refuses', async () => {
  const add = vi
    .spyOn(membersApi, 'add')
    .mockImplementation(({ name }) =>
      name === 'Omar'
        ? Promise.reject(refused('No seats left.'))
        : Promise.resolve(member('m3', name)),
    )
  const user = renderPage()
  await user.click(await screen.findByRole('button', { name: 'Add member' }))
  const dialog = within(screen.getByRole('dialog'))
  await user.click(dialog.getByRole('radio', { name: 'Several people' }))
  expect(dialog.queryByLabelText('Phone number')).not.toBeInTheDocument()

  const people = dialog.getByLabelText('Name and phone number, one person per line')
  await user.click(people)
  await user.paste('Sara, +20 10 5555 0101\nOmar')
  dialog.getByRole('combobox', { name: 'Role' }).focus()
  await user.keyboard('{Enter}')
  ;(await screen.findByRole('option', { name: 'Student' })).focus()
  await user.keyboard('{Enter}')
  await user.click(dialog.getByRole('button', { name: 'Add members' }))
  expect(await dialog.findByText(/Check line 2/)).toBeInTheDocument()
  expect(add).not.toHaveBeenCalled()

  await user.click(people)
  await user.paste(', +20 11 5555 0202')
  await user.click(dialog.getByRole('button', { name: 'Add members' }))
  expect(await dialog.findByText('Omar: No seats left.')).toBeInTheDocument()
  expect(dialog.getByText('1 member added.')).toBeInTheDocument()
  expect(people).toHaveValue('Omar, +20 11 55550202')
  expect(add.mock.calls.map(([body]) => body)).toEqual([
    { name: 'Sara', phone: '+201055550101', role: 'student' },
    { name: 'Omar', phone: '+201155550202', role: 'student' },
  ])
}, 20_000)
