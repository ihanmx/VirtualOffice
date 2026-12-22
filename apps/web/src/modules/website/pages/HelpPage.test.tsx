import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { ApiClient } from '@/services/api'
import { HelpPage } from './HelpPage'

const content = {
  hero: { title: 'How can we help?', text: 'Search the guides.' },
  search: { label: 'Search the guides', placeholder: '…' },
  labels: {
    most_read: 'Most read',
    results: 'Search results',
    count: '{n} articles',
    no_match: 'No guide matches “{query}”.',
  },
  topics: [{ id: 'drive', title: 'Recordings & Drive', text: 'Uploads' }],
  articles: [
    { topic: 'start', top: true, q: 'Inviting your team', a: 'By phone number.' },
    { topic: 'drive', top: false, q: 'A failed upload', a: 'Cirvo retries the transfer.' },
  ],
  support: { title: 'Still need help?', text: 'Ask us.', button: { label: 'Ask', to: '/contact' } },
}

beforeEach(() => {
  vi.spyOn(ApiClient, 'get').mockResolvedValue({ content })
})
afterEach(() => {
  vi.restoreAllMocks()
})

function renderPage() {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter>
        <HelpPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

const question = (name: string) => screen.queryByRole('button', { name })

it('searches the answers too', async () => {
  const user = renderPage()
  expect(await screen.findByRole('button', { name: 'Inviting your team' })).toBeInTheDocument()
  expect(question('A failed upload')).not.toBeInTheDocument()
  await user.type(screen.getByRole('searchbox'), 'retries')
  expect(question('A failed upload')).toBeInTheDocument()
  expect(question('Inviting your team')).not.toBeInTheDocument()
})

it('filters the list by the chosen topic', async () => {
  const user = renderPage()
  await user.click(await screen.findByRole('button', { name: /Recordings & Drive.*1 articles/ }))
  expect(question('A failed upload')).toBeInTheDocument()
  expect(question('Inviting your team')).not.toBeInTheDocument()
})
