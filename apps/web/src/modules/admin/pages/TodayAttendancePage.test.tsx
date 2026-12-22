import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/providers/queryClient'
import '@/config/i18n'
import { attendanceApi, type CorrectionRequestDto } from '@/modules/attendance'
import { membersApi, teamsApi } from '../api/members.api'
import { TodayAttendancePage } from './TodayAttendancePage'

vi.mock('@/modules/auth', () => ({
  useSession: () => ({ organization: { name: 'Acme', timezone: 'UTC' } }),
}))

const request: CorrectionRequestDto = {
  id: 'r1',
  status: 'pending',
  reason: 'My internet dropped',
  attendance: {
    id: 'a1',
    membership: { id: 'm1', name: 'Omar' },
    schedule_name: 'Evening class',
    local_date: '2026-12-20',
    starts_at: '2026-12-20T15:00:00Z',
    status: 'late',
  },
}

afterEach(() => {
  vi.restoreAllMocks()
})

it('dismisses a review request with the reason and drops it from the list', async () => {
  vi.spyOn(attendanceApi, 'list').mockResolvedValue([])
  vi.spyOn(membersApi, 'list').mockResolvedValue([])
  vi.spyOn(teamsApi, 'list').mockResolvedValue([])
  const requests = vi.spyOn(attendanceApi, 'requests').mockResolvedValueOnce([request])
  requests.mockResolvedValue([])
  const dismiss = vi.spyOn(attendanceApi, 'dismissRequest').mockResolvedValue()
  render(
    <QueryClientProvider client={createQueryClient()}>
      <TodayAttendancePage />
    </QueryClientProvider>,
  )
  const user = userEvent.setup()

  expect(await screen.findByText('My internet dropped')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Dismiss' }))
  const dialog = within(screen.getByRole('dialog'))
  await user.type(dialog.getByLabelText('Reason (optional)'), 'No sign of it')
  await user.click(dialog.getByRole('button', { name: 'Dismiss' }))

  await waitFor(() => expect(dismiss).toHaveBeenCalledWith('r1', 'No sign of it'))
  await waitFor(() => expect(screen.queryByText('My internet dropped')).not.toBeInTheDocument())
})
