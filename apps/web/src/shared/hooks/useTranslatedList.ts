import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'

export function readList<T = string>(t: TFunction, key: string): T[] {
  const value: unknown = t(key, { returnObjects: true })
  return Array.isArray(value) ? (value as T[]) : []
}

/** Reads an array (strings or objects) from the locale files, e.g. home.steps.items. */
export function useTranslatedList<T = string>(key: string): T[] {
  const { t } = useTranslation()
  return readList<T>(t, key)
}
