import { expect, it, vi } from 'vitest'
import { ApiError } from '@/services/api'
import { showServerErrors } from './serverErrors'

const invalid = (errors: Record<string, string[]>) =>
  new ApiError({ message: 'Invalid.', status: 422, kind: 'validation', errors })
const fields = { company_name: 'companyName', phone: 'phone' } as const

it('puts each message under its field and focuses the first', () => {
  const setError = vi.fn()
  const error = invalid({ company_name: ['Too long.'], phone: ['Already used.'] })
  expect(showServerErrors(error, setError, fields)).toBe(true)
  expect(setError.mock.calls).toEqual([
    ['companyName', { type: 'server', message: 'Too long.' }, { shouldFocus: true }],
    ['phone', { type: 'server', message: 'Already used.' }, { shouldFocus: false }],
  ])
})

it('reports errors that no field can show', () => {
  expect(showServerErrors(invalid({ plan: ['Limit.'] }), vi.fn(), fields)).toBe(false)
  expect(showServerErrors(new Error('offline'), vi.fn(), fields)).toBe(false)
})
