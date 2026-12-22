import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { ApiError } from '@/services/api'
import { platformApi, type PlatformOrganization } from '../api/platform.api'
import { OrganizationsPage } from './OrganizationsPage'

const nile: PlatformOrganization = {
  id: 'org-1',
  name: 'Nile Academy',
  status: 'pending',
  timezone: 'Africa/Cairo',
  student_count: '21-50',
  created_at: '2026-12-20T09:00:00Z',
  contact: { name: 'Mona Adel', phone: '+201000000000' },
}

beforeEach(() => {
  vi.spyOn(platformApi, 'organizations').mockImplementation((status) =>
    Promise.resolve(status === 'pending' ? [nile] : []),
  )
})
afterEach(() => vi.restoreAllMocks())

function renderPage() {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <OrganizationsPage />
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

it('shows who asked to join', async () => {
  renderPage()
  expect(await screen.findByText('Nile Academy')).toBeInTheDocument()
  expect(screen.getByText('Mona Adel')).toBeInTheDocument()
  expect(screen.getByRole('link')).toHaveAttribute('href', 'tel:+201000000000')
})

it('approves a company after a confirmation, then reloads the list', async () => {
  const approve = vi.spyOn(platformApi, 'approve').mockResolvedValue({ ...nile, status: 'active' })
  const user = renderPage()
  await user.click(await screen.findByRole('button', { name: 'Approve Nile Academy' }))
  expect(approve).not.toHaveBeenCalled()

  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Approve' }))

  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(approve).toHaveBeenCalledWith('org-1')
  expect(platformApi.organizations).toHaveBeenCalledTimes(2)
})

it('needs a reason to reject', async () => {
  const reject = vi.spyOn(platformApi, 'reject').mockResolvedValue({ ...nile, status: 'rejected' })
  const user = renderPage()
  await user.click(await screen.findByRole('button', { name: 'Reject Nile Academy' }))
  const dialog = within(screen.getByRole('dialog'))

  await user.click(dialog.getByRole('button', { name: 'Reject' }))
  expect(dialog.getByRole('alert')).toHaveTextContent('Write a reason')
  expect(reject).not.toHaveBeenCalled()

  await user.type(dialog.getByRole('textbox'), '  Not a school  ')
  await user.click(dialog.getByRole('button', { name: 'Reject' }))
  await waitFor(() => expect(reject).toHaveBeenCalledWith('org-1', 'Not a school'))
})

it('keeps the dialog open and says why an approval failed', async () => {
  vi.spyOn(platformApi, 'approve').mockRejectedValue(
    new ApiError({ message: 'Already approved.', status: 409, kind: 'unknown' }),
  )
  const user = renderPage()
  await user.click(await screen.findByRole('button', { name: 'Approve Nile Academy' }))
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Approve' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Already approved.')
  expect(screen.getByRole('dialog')).toBeInTheDocument()
})

it('offers a retry when the list cannot load', async () => {
  vi.mocked(platformApi.organizations).mockRejectedValueOnce(
    new ApiError({ message: 'Not allowed.', status: 403, kind: 'forbidden' }),
  )
  const user = renderPage()
  expect(await screen.findByRole('alert')).toHaveTextContent('Not allowed.')
  await user.click(screen.getByRole('button'))
  expect(await screen.findByText('Nile Academy')).toBeInTheDocument()
})
