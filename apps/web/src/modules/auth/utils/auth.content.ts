import i18n from 'i18next'

/** Auth messages used outside components. Getters, so each read is in the current language. */
export const authContent = {
  fallback: {
    get companyPending() {
      return i18n.t('auth.fallback.companyPending')
    },
    get companyRejected() {
      return i18n.t('auth.fallback.companyRejected')
    },
    get wrongCredentials() {
      return i18n.t('auth.fallback.wrongCredentials')
    },
    tooManyAttempts: (seconds: number) => i18n.t('auth.fallback.tooManyAttempts', { seconds }),
    get unexpected() {
      return i18n.t('auth.fallback.unexpected')
    },
    get noOrganization() {
      return i18n.t('auth.fallback.noOrganization')
    },
  },
  session: {
    get loading() {
      return i18n.t('auth.session.loading')
    },
    get failed() {
      return i18n.t('auth.session.failed')
    },
    get retry() {
      return i18n.t('auth.session.retry')
    },
  },
}
