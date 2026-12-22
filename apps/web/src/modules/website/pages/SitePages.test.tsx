import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { ApiClient, ApiError } from '@/services/api'
import { CareersPage } from './CareersPage'
import { PricingPage } from './PricingPage'
import { SecurityPage } from './SecurityPage'
import { TermsPage } from './TermsPage'

const hero = { title: 'Title', text: 'Text' }
const block = { title: 'Questions?', text: 'Write.', button: { label: 'Contact', to: '/contact' } }

afterEach(() => {
  vi.restoreAllMocks()
})

function renderPage(page: ReactNode, content: unknown) {
  vi.spyOn(ApiClient, 'get').mockResolvedValue({ content })
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter>{page}</MemoryRouter>
    </QueryClientProvider>,
  )
}

it('says so when there are no open roles', async () => {
  renderPage(<CareersPage />, {
    hero,
    values: { title: 'How we work', items: [] },
    openings: { title: 'Open roles', text: '', apply: 'Apply', empty: 'No open roles.', items: [] },
    cta: block,
  })
  expect(await screen.findByText('No open roles.')).toBeInTheDocument()
})

it('shows the terms sections', async () => {
  renderPage(<TermsPage />, {
    hero,
    sections: [{ title: '1. Who we are', paragraphs: ['Cirvo provides a virtual office.'] }],
    contact: block,
  })
  expect(await screen.findByRole('heading', { name: '1. Who we are' })).toBeInTheDocument()
  expect(screen.getByText('Cirvo provides a virtual office.')).toBeInTheDocument()
})

it('shows the edited text, and never opens an unknown link from it', async () => {
  renderPage(<SecurityPage />, {
    hero: { ...hero, title: 'Edited title' },
    pillars: [{ title: 'Edited pillar', text: 'Text' }],
    protect: { title: 'Protect', columns: [['Edited line']] },
    report: { title: 'Report', text: '', button: { label: 'Tell us', to: 'https://evil.example' } },
  })
  // The built-in text is there from the start.
  expect(screen.getByRole('heading', { name: 'Your data stays yours' })).toBeInTheDocument()
  expect(await screen.findByRole('heading', { name: 'Edited title' })).toBeInTheDocument()
  expect(screen.getByText('Edited line')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Tell us' })).toHaveAttribute(
    'href',
    'mailto:security@cirvo.app',
  )
})

it('compares the plans of the backend, with the prices of the cards', async () => {
  vi.spyOn(ApiClient, 'getPaginated').mockResolvedValue({
    items: ['Basic', 'Plus'].map((name, index) => ({
      key: name,
      name,
      blurb: '',
      highlights: [],
      cta: { to: '/register', label: `Get ${name}` },
      price_per_seat: { month: 500 * (index + 1), year: 6000 },
    })),
    meta: { currency: 'USD' },
  } as never)
  renderPage(<PricingPage />, {})
  expect(await screen.findByRole('columnheader', { name: /Basic\s*\$5 / })).toBeInTheDocument()
  expect(screen.getByRole('columnheader', { name: /Plus\s*\$10 / })).toBeInTheDocument()
  expect(screen.queryByText('Academy')).not.toBeInTheDocument()
  // Only as many columns as plans.
  expect(within(screen.getByRole('row', { name: /^Members / })).getAllByRole('cell')).toHaveLength(
    2,
  )
})

it('keeps the built-in text when the backend fails', async () => {
  const get = vi
    .spyOn(ApiClient, 'get')
    .mockRejectedValue(new ApiError({ message: 'Down', status: 404, kind: 'not_found' }))
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter>
        <SecurityPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  await waitFor(() => expect(get).toHaveBeenCalled())
  expect(screen.getByRole('heading', { name: 'Your data stays yours' })).toBeInTheDocument()
  expect(screen.getByText('Immutable audit log')).toBeInTheDocument()
})
