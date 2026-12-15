import { toE164 } from '@/shared/utils/phone'
import type {
  RegisterCompanyForm,
  RegisterCompanyRequest,
  ResetRequestForm,
  ResetRequestRequest,
  SignInForm,
  SignInRequest,
} from '../types/auth.types'

/** Maps API field names back to form field names, for server-side validation errors (422). */
export const registerCompanyFieldMap: Record<string, keyof RegisterCompanyForm> = {
  company_name: 'companyName',
  full_name: 'fullName',
  phone: 'phone',
  password: 'password',
  password_confirmation: 'confirmPassword',
  students_range: 'studentsRange',
  accept_terms: 'acceptTerms',
}

/** Forms are validated before mapping, so an invalid phone here is a programming error. */
function requireE164(country: string, phone: string): string {
  const e164 = toE164(country, phone)
  if (!e164) throw new Error('Invalid phone number')
  return e164
}

export function toSignInRequest(form: SignInForm): SignInRequest {
  return { phone: requireE164(form.country, form.phone), password: form.password }
}

export function toRegisterCompanyRequest(form: RegisterCompanyForm): RegisterCompanyRequest {
  return {
    company_name: form.companyName.trim(),
    full_name: form.fullName.trim(),
    phone: requireE164(form.country, form.phone),
    password: form.password,
    password_confirmation: form.confirmPassword,
    students_range: form.studentsRange,
    accept_terms: form.acceptTerms,
  }
}

export function toResetRequestRequest(form: ResetRequestForm): ResetRequestRequest {
  return { phone: requireE164(form.country, form.phone) }
}
