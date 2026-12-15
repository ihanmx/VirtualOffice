import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from '@/services/api'

/**
 * Copies Laravel 422 field errors onto the form. Returns true when at least one field was set,
 * so the caller can fall back to a banner for errors without a matching field.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fieldMap: Record<string, Path<T>>,
): boolean {
  if (!(error instanceof ApiError) || error.kind !== 'validation') return false
  let applied = false
  for (const [apiField, messages] of Object.entries(error.errors)) {
    const field = fieldMap[apiField]
    const message = messages[0]
    if (field && message) {
      setError(field, { type: 'server', message })
      applied = true
    }
  }
  return applied
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'An unexpected error occurred.'
}
