import {
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js/min'

export interface PhoneCountry {
  code: CountryCode
  name: string
  dialCode: string
  /** Placeholder shown in the national-number field (from the designs). */
  placeholder: string
}

/** Supported countries. Market/region is an open decision (SRS §16), so the list is easy to extend. */
export const PHONE_COUNTRIES: readonly PhoneCountry[] = [
  { code: 'EG', name: 'Egypt', dialCode: '+20', placeholder: 'XXX XXX XXXX' },
  { code: 'SA', name: 'Saudi Arabia', dialCode: '+966', placeholder: '5X XXX XXXX' },
  { code: 'AE', name: 'United Arab Emirates', dialCode: '+971', placeholder: '5X XXX XXXX' },
  { code: 'KW', name: 'Kuwait', dialCode: '+965', placeholder: 'XXXX XXXX' },
  { code: 'QA', name: 'Qatar', dialCode: '+974', placeholder: 'XXXX XXXX' },
  { code: 'BH', name: 'Bahrain', dialCode: '+973', placeholder: 'XXXX XXXX' },
  { code: 'OM', name: 'Oman', dialCode: '+968', placeholder: 'XXXX XXXX' },
  { code: 'JO', name: 'Jordan', dialCode: '+962', placeholder: '7X XXX XXXX' },
]

export const DEFAULT_PHONE_COUNTRY: CountryCode = 'EG'

export function findPhoneCountry(code: string): PhoneCountry {
  return PHONE_COUNTRIES.find((country) => country.code === code) ?? PHONE_COUNTRIES[0]!
}

/** Valid number of the selected country (a full number of another country is not). */
export function isValidPhone(country: string, nationalNumber: string): boolean {
  const parsed = parsePhoneNumberFromString(nationalNumber, country as CountryCode)
  if (!parsed?.isValid()) return false
  return `+${parsed.countryCallingCode}` === findPhoneCountry(country).dialCode
}

/** Arabic (٠-٩) and Persian (۰-۹) digits → 0-9; the full-width plus → "+". */
function toPlainDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/＋/g, '+')
}

/** The supported country a full number (digits, no "+") starts with, and the rest of the number. */
function splitDialCode(digits: string): { country: CountryCode; rest: string } | null {
  const match = PHONE_COUNTRIES.find(({ dialCode }) => digits.startsWith(dialCode.slice(1)))
  return match ? { country: match.code, rest: digits.slice(match.dialCode.length - 1) } : null
}

/**
 * Reads what was typed, pasted or autofilled in the national-number field. A country code moves to
 * the country picker: "+966 55 123 4567", "00966551234567" and "966551234567" all give Saudi Arabia
 * and "55 123 4567". A "+" with an unknown or unfinished code stays in the field.
 */
export function readPhoneInput(raw: string, country: string): { country: string; phone: string } {
  const text = toPlainDigits(raw)
  // A full number pasted next to older text replaces it.
  const plus = text.lastIndexOf('+')
  const hasPlus = plus !== -1
  const phone = text
    .slice(plus + 1)
    .replace(/[^\d ]/g, '')
    .trimStart()
  const digits = phone.replace(/ /g, '')

  const international = hasPlus || digits.startsWith('00')
  const found = splitDialCode(!hasPlus && international ? digits.slice(2) : digits)
  // Without "+" or "00" the digits could be a local number: switch only when they can't be.
  const switches =
    found &&
    (international || (!isValidPhone(country, digits) && isValidPhone(found.country, found.rest)))
  if (!switches) return { country, phone: hasPlus ? `+${phone}` : phone }

  const parsed = parsePhoneNumberFromString(found.rest, found.country)
  return {
    country: found.country,
    phone: parsed?.isValid()
      ? parsed.formatInternational().slice(findPhoneCountry(found.country).dialCode.length + 1)
      : found.rest,
  }
}

/** Valid full number written with its country code, e.g. "+20 10 5555 0101". */
export function isValidInternationalPhone(value: string): boolean {
  return value.trim().startsWith('+') && isValidPhoneNumber(value.trim())
}

/** Normalize to E.164 (e.g. +201112223334) as required by SRS §4.1. Returns null when invalid. */
export function toE164(country: string, nationalNumber: string): string | null {
  const parsed = parsePhoneNumberFromString(nationalNumber, country as CountryCode)
  return parsed?.isValid() ? parsed.number : null
}

/** For display: "+966551234567" → "+966 55 123 4567". */
export function formatPhone(e164: string): string {
  return parsePhoneNumberFromString(e164)?.formatInternational() ?? e164
}

/** Mask a phone for display, keeping only the last 4 digits: +20 ••• ••• 3334. */
export function maskPhone(e164: string): string {
  const parsed = parsePhoneNumberFromString(e164)
  if (!parsed) return e164
  const national = parsed.nationalNumber
  return `+${parsed.countryCallingCode} ••• ${national.slice(-4)}`
}
