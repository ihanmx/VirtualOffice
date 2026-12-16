import { z } from 'zod'

export type FieldErrors = Partial<Record<string, string>>

/** Runs a schema and returns the first error message per field ({} when valid). */
export function validate(schema: z.ZodType, values: unknown): FieldErrors {
  const result = schema.safeParse(values)
  if (result.success) return {}
  const errors: FieldErrors = {}
  for (const issue of result.error.issues) {
    const key = String(issue.path[0])
    errors[key] ??= issue.message
  }
  return errors
}
