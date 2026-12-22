import type { FieldPath, FieldValues, UseFormSetError } from 'react-hook-form'
import { ApiError } from '@/services/api'

/**
 * Puts the API's validation messages (422) under the matching form fields and focuses the first.
 * `fields` maps API field → form field. Returns false when something is left that no field can
 * show, so the form must show the error's own message.
 */
export function showServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: Record<string, FieldPath<T>>,
): boolean {
  if (!(error instanceof ApiError)) return false
  const names = Object.keys(error.errors)
  const known = names.filter((name) => name in fields)
  known.forEach((name, index) =>
    setError(
      fields[name]!,
      { type: 'server', message: error.fieldError(name) },
      { shouldFocus: index === 0 },
    ),
  )
  return known.length > 0 && known.length === names.length
}
