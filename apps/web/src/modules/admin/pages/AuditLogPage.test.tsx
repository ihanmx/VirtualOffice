import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { auditLogsApi } from '../api/auditLogs.api'
import { membersApi } from '../api/members.api'
import { AuditLogPage } from './AuditLogPage'

// The Select scrolls to the chosen option; jsdom has no element scrolling.
Element.prototype.scrollIntoView ??= () => {}

afterEach(() => {
  vi.restoreAllMocks()
})

it('choosing an action requests only that action', async () => {
  const entry = (id: string, action: string) => ({
    id,
    action,
    actor: { name: 'Mona' },
    created_at: '2026-12-01T10:00:00Z',
  })
  vi.spyOn(membersApi, 'list').mockResolvedValue([])
  const page = vi.spyOn(auditLogsApi, 'page').mockImplementation(async ({ action }) => ({
    items: [entry('a1', 'team.created'), entry('a2', 'drive.connected')].filter(
      (item) => !action || item.action === action,
    ),
    meta: { last_page: 1 },
  }))
  render(
    <QueryClientProvider client={createQueryClient()}>
      <AuditLogPage />
    </QueryClientProvider>,
  )
  const user = userEvent.setup()
  expect(await screen.findByText('Mona: team created')).toBeInTheDocument()
  expect(page).toHaveBeenCalledTimes(1)

  screen.getByRole('combobox', { name: 'Action' }).focus()
  await user.keyboard('{Enter}')
  await user.click(await screen.findByRole('option', { name: 'Drive connected' }))

  await waitFor(() => expect(screen.queryByText('Mona: team created')).not.toBeInTheDocument())
  expect(await screen.findByText('Mona connected Google Drive')).toBeInTheDocument()
  expect(page).toHaveBeenCalledTimes(2)
  expect(page.mock.lastCall?.[0]).toMatchObject({ action: 'drive.connected' })
})
