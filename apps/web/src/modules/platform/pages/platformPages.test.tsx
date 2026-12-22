import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { createMemoryRouter, Link, RouterProvider } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { ApiClient, ApiError } from '@/services/api'
import { ContactMessagesPage } from './ContactMessagesPage'
import { OrganizationPage } from './OrganizationPage'
import { PlatformAuditLogPage } from './PlatformAuditLogPage'
import { PlatformOverviewPage } from './PlatformOverviewPage'
import { PlatformSettingsPage } from './PlatformSettingsPage'
import { SupportAccessPage } from './SupportAccessPage'
import { WebsiteTextPage } from './WebsiteTextPage'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Answers GETs by path like the server, through the real schemas. */
function serve(answers: Record<string, unknown>) {
  const asked: string[] = []
  const answer = (url: string, params: Record<string, unknown> = {}) => {
    const query = Object.entries(params)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => `${key}=${String(value)}`)
      .join('&')
    asked.push(query ? `${url}?${query}` : url)
    if (!(url in answers)) throw new ApiError({ message: 'n/a', status: 404, kind: 'not_found' })
    return answers[url]
  }
  vi.spyOn(ApiClient, 'get').mockImplementation(async (url, { schema, params } = {}) => {
    const data = answer(url, params)
    return (schema ? schema.parse(data) : data) as never
  })
  vi.spyOn(ApiClient, 'getPaginated').mockImplementation(async (url, { schema, params } = {}) => {
    const { items, meta } = answer(url, params) as { items: unknown[]; meta: object }
    return { items: items.map((item) => schema!.parse(item)), meta } as never
  })
  return asked
}

function renderPage(element: ReactElement, path = '/', route = '/') {
  const router = createMemoryRouter(
    [
      {
        path: route,
        element: (
          <>
            {element}
            <Link to="/elsewhere">Elsewhere</Link>
          </>
        ),
      },
      { path: '*', element: <p>another page</p> },
    ],
    { initialEntries: [path] },
  )
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

it('overview: numbers that may arrive as text, linked to their lists', async () => {
  serve({
    '/platform/overview': {
      organizations: { active: 2, suspended: 0, pending: 13, rejected: 0 },
      subscriptions: [{ plan: 'academy', status: 'trialing', total: 4 }],
      revenue: {
        currency: 'USD',
        last_30_days: 48000,
        paid_invoices_30_days: 3,
        open_invoices: 1,
      },
      usage: {
        users: 90,
        active_members: 80,
        workspaces: 5,
        rooms: 20,
        recordings: 7,
        storage_bytes: 1024,
      },
      inbox: { unhandled_messages: 1 },
      signups: [],
      recent_organizations: [{ id: 'o1', name: 'Nile', status: 'active', created_at: null }],
      health: {
        database: true,
        cache: false,
        queue_backlog: '6',
        failed_jobs_24h: '0',
        recording_uploads_failed: 0,
        drive_connections_needing_attention: 0,
      },
    },
  })
  renderPage(<PlatformOverviewPage />)
  expect(await screen.findByText('$480.00')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Waiting for review 13/ })).toHaveAttribute(
    'href',
    '/platform/organizations?status=pending',
  )
  expect(screen.getByText('Academy, Trial')).toBeInTheDocument()
  expect(screen.getByText('Down')).toBeInTheDocument()
})

it('company details: works without a plan or members, and asks for support access', async () => {
  serve({
    '/platform/organizations/o1': {
      id: 'o1',
      name: 'Nile',
      status: 'active',
      admins: [{ name: 'Mona', phone: '+201012345678' }],
      members: [],
      subscription: null,
      usage: null,
      drive: null,
      rules: { idle_tracking: true },
    },
    '/platform/support-access': { items: [], meta: {} },
  })
  const post = vi.spyOn(ApiClient, 'post').mockResolvedValue({})
  const user = renderPage(<OrganizationPage />, '/c/o1', '/c/:organizationId')
  expect(await screen.findByText('No subscription.')).toBeInTheDocument()
  expect(screen.getByText('Idle tracking')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Request access' }))
  const dialog = within(screen.getByRole('dialog'))
  await user.click(dialog.getByRole('button', { name: 'Send request' }))
  expect(dialog.getByRole('alert')).toHaveTextContent('Write why')
  await user.type(dialog.getByRole('textbox'), 'Rooms do not load')
  await user.click(dialog.getByRole('button', { name: 'One hour more' }))
  await user.click(dialog.getByRole('button', { name: 'Send request' }))
  await waitFor(() =>
    expect(post).toHaveBeenCalledWith(
      '/platform/organizations/o1/support-access',
      { reason: 'Rooms do not load', hours: 5 },
      expect.anything(),
    ),
  )
})

it('support access: only waiting and running requests can end', async () => {
  const grant = { organization: { id: 'o1', name: 'Nile' }, reason: 'Help', hours: 2 }
  serve({
    '/platform/support-access': {
      items: [
        { ...grant, id: 'g1', status: 'pending' },
        { ...grant, id: 'g2', status: 'approved', expires_at: '2020-01-01T00:00:00Z' },
        { ...grant, id: 'g3', status: 'denied' },
      ],
      meta: {},
    },
  })
  const post = vi.spyOn(ApiClient, 'post').mockResolvedValue({})
  const user = renderPage(<SupportAccessPage />)
  expect(await screen.findByText('Expired')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'End access' })).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Withdraw' }))
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Withdraw' }))
  await waitFor(() =>
    expect(post).toHaveBeenCalledWith(
      '/platform/support-access/g1/end',
      undefined,
      expect.anything(),
    ),
  )
})

it('messages: marks one as handled and reads the list again', async () => {
  const asked = serve({
    '/platform/contact-messages': {
      items: [{ id: 'm1', name: 'Sara', message: 'Hello', email: 'sara@example.com' }],
      meta: { current_page: 1, last_page: 1, open: 1 },
    },
  })
  const patch = vi.spyOn(ApiClient, 'patch').mockResolvedValue({})
  const user = renderPage(<ContactMessagesPage />)
  await user.click(await screen.findByRole('button', { name: 'Mark as handled' }))
  await waitFor(() =>
    expect(patch).toHaveBeenCalledWith('/platform/contact-messages/m1', { handled: true }),
  )
  await waitFor(() => expect(asked).toHaveLength(2))
})

it('audit log: one request, and the next page on demand', async () => {
  const asked = serve({
    '/platform/audit-logs': {
      items: [
        {
          id: 'a1',
          action: 'organization.approved',
          actor: { name: 'Root' },
          organization: { name: 'Nile' },
          created_at: '2026-12-01T10:00:00Z',
        },
      ],
      meta: { last_page: 2 },
    },
  })
  const user = renderPage(<PlatformAuditLogPage />)
  expect(await screen.findByText('Root: organization approved')).toBeInTheDocument()
  expect(asked).toEqual(['/platform/audit-logs?page=1'])
  await user.click(screen.getByRole('button', { name: 'Load more' }))
  await waitFor(() => expect(asked[1]).toBe('/platform/audit-logs?page=2'))
  await waitFor(() =>
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument(),
  )
})

it('settings: closing registration asks first', async () => {
  serve({ '/platform/settings': { registration_open: true } })
  const patch = vi.spyOn(ApiClient, 'patch').mockResolvedValue({ registration_open: false })
  const user = renderPage(<PlatformSettingsPage />)
  await user.click(await screen.findByRole('switch'))
  expect(patch).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Close registration' }))
  await waitFor(() => expect(screen.getByRole('switch')).not.toBeChecked())
  expect(patch).toHaveBeenCalledWith(
    '/platform/settings',
    { registration_open: false },
    expect.anything(),
  )
})

it('website text: edits nested text, keeps the rest, and warns before losing it', async () => {
  serve({
    '/platform/site': [{ page: 'terms', locales: ['en', 'ar'] }],
    '/platform/site/terms/en': {
      page: 'terms',
      locale: 'en',
      content: [],
      updated_at: null,
      default: { title: 'Terms', sections: [{ title: 'One', paragraphs: ['A'] }], columns: 2 },
    },
  })
  const put = vi.spyOn(ApiClient, 'put').mockImplementation(
    async (_url, body) =>
      ({
        page: 'terms',
        locale: 'en',
        updated_at: '2026-12-22T10:00:00Z',
        ...(body as object),
      }) as never,
  )
  const user = renderPage(<WebsiteTextPage />)
  await user.type((await screen.findAllByLabelText('Title'))[1]!, ' two')
  await user.click(screen.getByRole('button', { name: 'Add item to Paragraphs' }))

  await user.click(screen.getByRole('link', { name: 'Elsewhere' }))
  await user.click(screen.getByRole('button', { name: 'Keep editing' }))

  await user.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() =>
    expect(put).toHaveBeenCalledWith(
      '/platform/site/terms/en',
      {
        content: {
          title: 'Terms',
          sections: [{ title: 'One two', paragraphs: ['A', ''] }],
          columns: 2,
        },
      },
      expect.anything(),
    ),
  )
  expect(await screen.findByText(/Last edited/)).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Elsewhere' }))
  expect(await screen.findByText('another page')).toBeInTheDocument()
})
