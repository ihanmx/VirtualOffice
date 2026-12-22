import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { ApiError } from '@/services/api'
import { plansApi, type PlatformPlan } from '../api/plans.api'
import { PlansPage } from './PlansPage'

const academy: PlatformPlan = {
  key: 'academy',
  price: 850,
  seats: null,
  workspaces: 5,
  rooms: null,
  storage_gb: 100,
  guest_minutes: 5000,
  features: ['recordings'],
  content: {
    en: { name: 'Academy', cta: { label: 'Try', to: '/register' }, note: 'kept' },
    ar: { name: 'أكاديمية', cta: { label: 'جرّب', to: '/register' } },
  },
  active: true,
  sort: 2,
}

beforeEach(() => {
  vi.spyOn(plansApi, 'list').mockResolvedValue({ plans: [academy], currency: 'USD', features: [] })
})
afterEach(() => {
  vi.restoreAllMocks()
})

function renderPage() {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <PlansPage />
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

it('shows the price per seat and unlimited limits', async () => {
  renderPage()
  expect(await screen.findByText('$8.50')).toBeInTheDocument()
  expect(screen.getAllByText('Unlimited')).toHaveLength(2)
})

it('takes a plan off sale with only that change', async () => {
  const change = vi.spyOn(plansApi, 'change').mockResolvedValue({ ...academy, active: false })
  const user = renderPage()
  await user.click(await screen.findByRole('switch'))
  await waitFor(() => expect(change).toHaveBeenCalledWith('academy', { active: false }))
  await waitFor(() => expect(screen.getByRole('switch')).not.toBeChecked())
  expect(plansApi.list).toHaveBeenCalledTimes(1)
})

it('saves in cents, keeps unknown wording, and reopens with the reason when refused', async () => {
  const change = vi
    .spyOn(plansApi, 'change')
    .mockRejectedValue(new ApiError({ message: 'Too cheap.', status: 422, kind: 'validation' }))
  const user = renderPage()
  await user.click(await screen.findByRole('button', { name: 'Edit Academy' }))
  const price = screen.getByLabelText(/Price per seat/)
  await user.clear(price)
  await user.type(price, '9.99')
  await user.click(screen.getByRole('button', { name: 'Save' }))

  await waitFor(() => expect(change).toHaveBeenCalled())
  const body = change.mock.calls[0]![1]
  expect(body).toMatchObject({ price: 999, seats: null, workspaces: 5 })
  expect(body.content?.en).toMatchObject({ name: 'Academy', note: 'kept' })
  const dialog = within(await screen.findByRole('dialog'))
  expect(dialog.getByRole('alert')).toHaveTextContent('Too cheap.')
  expect(dialog.getByLabelText(/Price per seat/)).toHaveValue('9.99')
})

it('shows the language that misses a text', async () => {
  const create = vi.spyOn(plansApi, 'create')
  const user = renderPage()
  await user.click(await screen.findByRole('button', { name: 'New plan' }))
  await user.type(screen.getByLabelText('Key'), 'plus')
  await user.type(screen.getByLabelText(/Price per seat/), '5')
  await user.type(screen.getByLabelText('Name'), 'Plus')
  await user.click(screen.getByRole('button', { name: 'Create plan' }))
  expect(await screen.findByText('Enter a name.')).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: 'Arabic' })).toBeChecked()
  expect(create).not.toHaveBeenCalled()
})
