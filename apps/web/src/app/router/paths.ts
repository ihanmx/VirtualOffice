/** Central route path registry. Modules reference paths from here instead of hard-coding strings. */
export const paths = {
  home: '/',
  auth: {
    signIn: '/sign-in',
    registerCompany: '/register',
    forgotPassword: '/forgot-password',
  },
} as const
