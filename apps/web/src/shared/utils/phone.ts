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

export function isValidPhone(country: string, nationalNumber: string): boolean {
  return isValidPhoneNumber(nationalNumber, country as CountryCode)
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

/** Mask a phone for display, keeping only the last 4 digits: +20 ••• ••• 3334. */
export function maskPhone(e164: string): string {
  const parsed = parsePhoneNumberFromString(e164)
  if (!parsed) return e164
  const national = parsed.nationalNumber
  return `+${parsed.countryCallingCode} ••• ${national.slice(-4)}`
}
