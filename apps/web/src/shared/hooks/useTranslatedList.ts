import { useTranslation } from 'react-i18next'

/** Reads an array (strings or objects) from the locale files, e.g. home.steps.items. */
export function useTranslatedList<T = string>(key: string): T[] {
  const { t } = useTranslation()
  const value: unknown = t(key, { returnObjects: true })
  return Array.isArray(value) ? (value as T[]) : []
}
