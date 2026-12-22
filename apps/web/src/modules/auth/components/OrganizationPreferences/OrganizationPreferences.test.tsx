import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { paths } from '@/app/router/paths'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { ApiClient, ApiError, organizationContext } from '@/services/api'
import { OrganizationPreferences } from './OrganizationPreferences'

vi.mock('@/shared/hooks/useTheme', () => ({
  useTheme: () => ({ resolvedTheme: 'light', setTheme: vi.fn() }),
}))

const answers: Record<string, unknown> = {
  '/me': {
    id: 'u1',
    name: 'Mona',
    memberships: [
      { id: 'm1', role: 'admin', organization: { id: 'o1', name: 'Nile', timezone: 'UTC' } },
    ],
  },
  '/auth/sessions': [],
  '/orgs/o1': {
    id: 'o1',
    name: 'Nile',
    timezone: 'UTC',
    status: 'active',
    min_attendance_percent: 80,
    rules: { idle_tracking: true, two_factor_required: false },
    settings: { recording_retention_days: 90 },
    ai_transcripts_available: false,
  },
  '/orgs/o1/report-settings': { send_time: '08:00' },
}

beforeEach(() => {
  vi.spyOn(organizationContext, 'path').mockImplementation((path = '') => `/orgs/o1${path}`)
  vi.spyOn(ApiClient, 'get').mockImplementation(async (url, { schema } = {}) => {
    const data = answers[url]
    return (schema ? schema.parse(data) : data) as never
  })
  vi.spyOn(ApiClient, 'getAll').mockResolvedValue([])
})
afterEach(() => {
  vi.restoreAllMocks()
})

function renderPage() {
  const router = createMemoryRouter(
    [
      { path: '/', element: <OrganizationPreferences /> },
      { path: paths.auth.signIn, element: <p>sign in page</p> },
    ],
    { initialEntries: ['/'] },
  )
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

// The whole preferences page: slower than the default 5 s when every test file runs at once.
const TIMEOUT = 20_000

it(
  'sends only the changed settings, after confirming what they delete',
  async () => {
    const patch = vi.spyOn(ApiClient, 'patch').mockResolvedValue({})
    const user = renderPage()
    const recordings = await screen.findByLabelText('Keep recordings for')
    expect(recordings).toHaveValue(90)
    expect(screen.queryByRole('switch', { name: /AI transcripts/ })).not.toBeInTheDocument()

    await user.clear(recordings)
    await user.type(recordings, '30')
    await user.click(screen.getByRole('switch', { name: /Require two-step/ }))
    await user.click(screen.getByRole('button', { name: 'Save change' }))

    const dialog = within(await screen.findByRole('dialog'))
    expect(dialog.getByText(/Recordings older than 30 days/)).toBeInTheDocument()
    expect(dialog.getByText(/Every member, you included/)).toBeInTheDocument()
    expect(patch).not.toHaveBeenCalled()
    await user.click(dialog.getByRole('button', { name: 'Save change' }))
    await waitFor(() =>
      expect(patch).toHaveBeenCalledWith('/orgs/o1', {
        settings: { two_factor_required: true, recording_retention_days: 30 },
      }),
    )
  },
  TIMEOUT,
)

it(
  'deleting the account: a wrong password keeps the dialog, success signs out',
  async () => {
    const remove = vi.spyOn(ApiClient, 'delete').mockRejectedValueOnce(
      new ApiError({
        message: 'Invalid',
        status: 422,
        kind: 'validation',
        errors: { password: ['The password is wrong.'] },
      }),
    )
    const user = renderPage()
    await user.click(await screen.findByRole('button', { name: 'Delete my account' }))
    const dialog = within(screen.getByRole('dialog'))
    await user.type(dialog.getByLabelText('Current password'), 'guess')
    await user.click(dialog.getByRole('button', { name: 'Delete account' }))
    expect(await dialog.findByText('The password is wrong.')).toBeInTheDocument()
    expect(dialog.getByLabelText('Current password')).toHaveValue('guess')

    remove.mockResolvedValueOnce(undefined)
    await user.click(dialog.getByRole('button', { name: 'Delete account' }))
    expect(await screen.findByText('sign in page')).toBeInTheDocument()
    expect(remove).toHaveBeenLastCalledWith('/me', { params: { password: 'guess' } })
  },
  TIMEOUT,
)
