import { describe, expect, it } from 'vitest'
import { isValidPhone, PHONE_COUNTRIES, readPhoneInput, toE164 } from './phone'

describe('readPhoneInput', () => {
  it.each([
    '+966551234567',
    '+966 55 123 4567',
    '+966-55-123-4567',
    '+966 (0) 55 123 4567',
    '00966551234567',
    '00 966 55 123 4567',
    '966551234567',
    '٠٠٩٦٦٥٥١٢٣٤٥٦٧',
    '+٩٦٦ ٥٥ ١٢٣ ٤٥٦٧',
    '\u202a+966 55 123 4567\u202c',
    'Tel: +966 55 123 4567',
    '10 1234+966551234567',
  ])('reads %s as a Saudi number', (raw) => {
    expect(readPhoneInput(raw, 'EG')).toEqual({ country: 'SA', phone: '55 123 4567' })
  })

  it.each(PHONE_COUNTRIES)('selects $name from $dialCode', ({ code, dialCode }) => {
    const other = code === 'EG' ? 'SA' : 'EG'
    expect(readPhoneInput(dialCode, other)).toEqual({ country: code, phone: '' })
  })

  it('keeps an unfinished country code while it is typed', () => {
    for (const raw of ['+', '+9', '+96', '00', '0096']) {
      expect(readPhoneInput(raw, 'EG')).toEqual({ country: 'EG', phone: raw })
    }
  })

  it('leaves local numbers alone', () => {
    expect(readPhoneInput('010 1234 5678', 'EG')).toEqual({ country: 'EG', phone: '010 1234 5678' })
    expect(readPhoneInput('0551234567', 'SA')).toEqual({ country: 'SA', phone: '0551234567' })
    // A valid Kuwaiti number that starts with Kuwait's own code.
    expect(readPhoneInput('96512345', 'KW')).toEqual({ country: 'KW', phone: '96512345' })
  })

  it('drops letters and symbols', () => {
    expect(readPhoneInput('10-12ab34', 'EG')).toEqual({ country: 'EG', phone: '101234' })
  })

  it('keeps a number of an unsupported country visible, and invalid', () => {
    const next = readPhoneInput('+12025550123', 'EG')
    expect(next).toEqual({ country: 'EG', phone: '+12025550123' })
    expect(isValidPhone(next.country, next.phone)).toBe(false)
  })

  it('gives the full number to send', () => {
    const next = readPhoneInput('+966 55 123 4567', 'EG')
    expect(isValidPhone(next.country, next.phone)).toBe(true)
    expect(toE164(next.country, next.phone)).toBe('+966551234567')
  })
})
