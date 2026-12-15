import { cn } from './cn'

describe('cn', () => {
  it('keeps a design-system text size next to a text colour', () => {
    expect(cn('text-body-1', 'text-fg-inverse')).toBe('text-body-1 text-fg-inverse')
    expect(cn('text-label-2 font-semibold text-fg-default')).toBe(
      'text-label-2 font-semibold text-fg-default',
    )
  })

  it('still resolves real conflicts', () => {
    expect(cn('text-body-3', 'text-body-2')).toBe('text-body-2')
    expect(cn('text-fg-muted', 'text-fg-default')).toBe('text-fg-default')
    expect(cn('rounded-8', 'rounded-12')).toBe('rounded-12')
  })
})
