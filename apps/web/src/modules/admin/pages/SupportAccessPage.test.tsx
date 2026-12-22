import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { ApiError } from '@/services/api'
import type { SupportAccessGrant } from '@/shared/schema/supportAccess.schema'
import { supportAccessApi } from '../api/supportAccess.api'
import { SupportAccessPage } from './SupportAccessPage'

const waiting: SupportAccessGrant = {
  id: 'g1',
  requested_by: { name: 'Root' },
  reason: 'Rooms do not load',
  hours: 3,
  status: 'pending',
}

afterEach(() => vi.restoreAllMocks())

function renderPage(items: SupportAccessGrant[]) {
  vi.spyOn(supportAccessApi, 'page').mockResolvedValue({ items, meta: {} })
  render(
    <QueryClientProvider client={createQueryClient()}>
      <SupportAccessPage />
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

it('approves a request after saying for how long, and shows why it failed', async () => {
  const decide = vi
    .spyOn(supportAccessApi, 'decide')
    .mockRejectedValueOnce(
      new ApiError({ message: 'Already withdrawn.', status: 409, kind: 'unknown' }),
    )
    .mockResolvedValueOnce(waiting)
  const user = renderPage([waiting])
  await user.click(await screen.findByRole('button', { name: 'Approve' }))
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getByText(/for 3 hours/)).toBeInTheDocument()
  await user.click(dialog.getByRole('button', { name: 'Approve' }))
  expect(await dialog.findByRole('alert')).toHaveTextContent('Already withdrawn.')
  await user.click(dialog.getByRole('button', { name: 'Approve' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(decide).toHaveBeenLastCalledWith('g1', 'approve')
})

it('offers only to end access that is running', async () => {
  renderPage([
    { ...waiting, status: 'approved', expires_at: new Date(Date.now() + 3_600_000).toISOString() },
  ])
  expect(await screen.findByRole('button', { name: 'End access' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument()
})
