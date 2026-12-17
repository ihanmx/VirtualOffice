import { toE164 } from '@/shared/utils/phone'
import type { SignInForm, SignInRequest } from '../types/auth.types'

/** Forms are validated before mapping, so an invalid phone here is a programming error. */
function requireE164(country: string, phone: string): string {
  const e164 = toE164(country, phone)
  if (!e164) throw new Error('Invalid phone number')
  return e164
}

/** Form → API body: the phone is normalized to E.164 (SRS §4.1). */
export function toSignInRequest(form: SignInForm): SignInRequest {
  return { phone: requireE164(form.country, form.phone), password: form.password }
}
