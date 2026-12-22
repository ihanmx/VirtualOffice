import { useTranslation } from 'react-i18next'

/** The page language as the public API takes it. */
export function useApiLocale(): 'en' | 'ar' {
  const { i18n } = useTranslation()
  return i18n.language.startsWith('ar') ? 'ar' : 'en'
}
