export const PASSWORD_MIN_LENGTH = 8
export const OTP_LENGTH = 4
export const OTP_RESEND_SECONDS = 30

export const STUDENT_RANGES = ['1-20', '21-50', '51-100', '101-500', '500+'] as const

/** Error codes the API returns on sign-in for companies that are not active yet. */
export const AUTH_ERROR_CODES = {
  companyPending: 'company_pending',
  companyRejected: 'company_rejected',
} as const
