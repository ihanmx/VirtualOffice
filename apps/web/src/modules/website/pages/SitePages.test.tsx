import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { ApiClient } from '@/services/api'
import { CareersPage } from './CareersPage'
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
