/** Static copy for the auth screens (from docs/ui/00-auth). Kept in one place for future i18n. */
export const authContent = {
  testimonial: {
    quote: 'We stopped chasing attendance sheets. The report is ready before the session ends.',
    author: 'Mona Adel, Program lead at Masar Bootcamp',
  },
  studentsRangeOptions: [
    { value: '1-20', label: '1–20' },
    { value: '21-50', label: '21–50' },
    { value: '51-200', label: '51–200' },
    { value: '201+', label: 'More than 200' },
  ],
  fallback: {
    companyPending:
      'Your company is still waiting for admin approval. You can sign in as soon as it’s approved.',
    companyRejected:
      'Your company’s registration wasn’t approved. Contact support if you think this is a mistake.',
    wrongCredentials: 'The phone number or password is incorrect.',
    tooManyAttempts: (seconds: number) => `Too many attempts. Try again in ${seconds} seconds.`,
    unexpected: 'An unexpected error occurred. Please try again.',
    noOrganization: 'Your account is not part of any organization yet.',
  },
  session: {
    loading: 'Checking your session…',
    failed: 'We couldn’t reach the server to check your session.',
    retry: 'Try again',
  },
}
