import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { ApiClient, ApiError, organizationContext } from '@/services/api'
import { membersApi, teamsApi, type MembershipDto, type TeamDto } from '../api/members.api'
import { TeamsPage } from './TeamsPage'

const frontend: TeamDto = { id: 't1', name: 'Frontend' }

const member = (
  id: string,
  name: string,
  role: MembershipDto['role'],
  teams: MembershipDto['teams'] = [],
): MembershipDto => ({ id, role, status: 'active', user: { id: `u-${id}`, name }, teams })

const people = [
  member('m1', 'Yusuf Mentor', 'mentor'),
  member('m2', 'Nour Khalil', 'student', [{ id: 't1', name: 'Frontend' }]),
  member('m3', 'Omar Said', 'student'),
]

/** A request answered by hand, to look at the page while it runs. */
function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (error: Error) => void
  const promise = new Promise<T>((yes, no) => {
    resolve = yes
    reject = no
  })
  return { promise, resolve, reject }
}

beforeEach(() => {
  // Radix Checkbox measures itself; jsdom has no ResizeObserver.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  vi.spyOn(organizationContext, 'path').mockImplementation((path = '') => `/orgs/o1${path}`)
  vi.spyOn(teamsApi, 'list').mockResolvedValue([frontend])
  vi.spyOn(membersApi, 'list').mockResolvedValue(people)
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function renderPage() {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <TeamsPage />
    </QueryClientProvider>,
  )
  return userEvent.setup()
}
const card = (name: string) => screen.getByRole('heading', { name }).closest('article')!

it('shows each team with its people and warns when students have no mentor', async () => {
  renderPage()
  await screen.findByRole('heading', { name: 'Frontend' })
  expect(card('Frontend')).toHaveTextContent('1 member')
  expect(card('Frontend')).toHaveTextContent('No mentor yet')
})

it('shows a new team at once while it is created, then the saved one without reloading', async () => {
  const request = deferred<TeamDto>()
  const create = vi.spyOn(teamsApi, 'create').mockReturnValue(request.promise)
  const user = renderPage()
  await user.click(await screen.findByRole('button', { name: 'New team' }))
  await user.type(screen.getByLabelText('Team name'), '  Backend ')
  await user.click(screen.getByRole('checkbox', { name: /Yusuf Mentor/ }))
  await user.click(screen.getByRole('checkbox', { name: /Omar Said/ }))
  await user.click(screen.getByRole('button', { name: 'Create team' }))

  await screen.findByRole('heading', { name: 'Backend' })
  expect(card('Backend')).toHaveAttribute('aria-busy', 'true')
  expect(card('Backend')).toHaveTextContent('Creating…')
  expect(card('Backend')).toHaveTextContent('2 members')
  expect(create.mock.calls[0]![0]).toEqual({ name: 'Backend', memberIds: ['m1', 'm3'] })

  request.resolve({ id: 't2', name: 'Backend' })
  await waitFor(() => expect(card('Backend')).not.toHaveAttribute('aria-busy'))
  expect(card('Backend')).toHaveTextContent('2 members')
  expect(teamsApi.list).toHaveBeenCalledTimes(1)
  expect(membersApi.list).toHaveBeenCalledTimes(1)
})

it('opens the form again with what was typed when the server refuses', async () => {
  vi.spyOn(teamsApi, 'create').mockRejectedValue(
    new ApiError({
      message: 'Invalid.',
      status: 422,
      kind: 'validation',
      errors: { name: ['The name is reserved.'] },
    }),
  )
  const user = renderPage()
  await user.click(await screen.findByRole('button', { name: 'New team' }))
  await user.type(screen.getByLabelText('Team name'), 'Admins')
  await user.click(screen.getByRole('checkbox', { name: /Omar Said/ }))
  await user.click(screen.getByRole('button', { name: 'Create team' }))

  expect(await screen.findByText('The name is reserved.')).toBeInTheDocument()
  expect(screen.getByLabelText('Team name')).toHaveValue('Admins')
  expect(screen.getByRole('checkbox', { name: /Omar Said/ })).toBeChecked()
})

it('refuses an empty name and a name already used, without a request', async () => {
  const create = vi.spyOn(teamsApi, 'create')
  const user = renderPage()
  await user.click(await screen.findByRole('button', { name: 'New team' }))
  await user.click(screen.getByRole('button', { name: 'Create team' }))
  expect(await screen.findByText('Name the team')).toBeInTheDocument()
  await user.type(screen.getByLabelText('Team name'), 'frontend')
  await user.click(screen.getByRole('button', { name: 'Create team' }))
  expect(await screen.findByText('Another team already has this name')).toBeInTheDocument()
  expect(create).not.toHaveBeenCalled()
})

it('sends only what changed when a team is edited', async () => {
  const change = vi.spyOn(teamsApi, 'change').mockResolvedValue({ id: 't1', name: 'Web' })
  const user = renderPage()
  await user.click(await screen.findByRole('button', { name: 'Edit Frontend' }))
  const name = screen.getByLabelText('Team name')
  await user.clear(name)
  await user.type(name, 'Web')
  await user.click(screen.getByRole('button', { name: 'Save team' }))
  await waitFor(() =>
    expect(change).toHaveBeenCalledWith('t1', { name: 'Web', add: [], remove: [] }),
  )
  await waitFor(() => expect(card('Web')).not.toHaveAttribute('aria-busy'))
  expect(card('Web')).toHaveTextContent('1 member')
})

it('deletes after a confirmation, and keeps the team when that fails', async () => {
  const request = deferred<void>()
  const remove = vi.spyOn(teamsApi, 'remove').mockReturnValueOnce(request.promise)
  const user = renderPage()
  const confirmDelete = async () => {
    await user.click(screen.getByRole('button', { name: 'Delete Frontend' }))
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete team' }),
    )
  }
  await screen.findByRole('heading', { name: 'Frontend' })
  await confirmDelete()
  await waitFor(() => expect(card('Frontend')).toHaveTextContent('Deleting…'))
  request.reject(new ApiError({ message: 'No.', status: 500, kind: 'server' }))
  await waitFor(() => expect(card('Frontend')).not.toHaveAttribute('aria-busy'))

  remove.mockResolvedValueOnce(undefined)
  await confirmDelete()
  expect(await screen.findByText(/No teams yet/)).toBeInTheDocument()
})

it('keeps people someone else added meanwhile, and only renames when only the name changed', async () => {
  const get = vi
    .spyOn(ApiClient, 'get')
    .mockResolvedValue({ ...frontend, members: [{ id: 'm2' }, { id: 'm9' }] })
  const put = vi.spyOn(ApiClient, 'put').mockResolvedValue(frontend)
  await teamsApi.change('t1', { add: ['m1'], remove: ['m2'] })
  expect(put.mock.calls[0]![1]).toEqual({ name: undefined, member_ids: ['m9', 'm1'] })

  get.mockClear()
  await teamsApi.change('t1', { name: 'Web', add: [], remove: [] })
  expect(get).not.toHaveBeenCalled()
  expect(put.mock.calls[1]![1]).toEqual({ name: 'Web', member_ids: undefined })
})
