import axios, { type AxiosResponse } from 'axios'

/** Laravel API Resource envelope: `{ data, meta?, links?, message? }`. */
export interface ApiEnvelope<T> {
  data: T
  meta?: ApiMeta
  message?: string
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export type ApiMeta = Partial<PaginationMeta> & Record<string, unknown>

export interface Paginated<T> {
  items: T[]
  meta: ApiMeta
}

export type ValidationErrors = Record<string, string[]>

export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'canceled'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'validation'
  | 'rate_limited'
  | 'server'
  | 'unknown'

/** Normalized error thrown by every ApiClient call. */
export class ApiError extends Error {
  readonly status: number
  readonly kind: ApiErrorKind
  readonly errors: ValidationErrors
  readonly retryAfterSeconds: number | null
  /** Machine-readable error code from the API body (`{ code: "company_pending" }`), if any. */
  readonly code: string | null

  constructor(params: {
    message: string
    status: number
    kind: ApiErrorKind
    errors?: ValidationErrors
    retryAfterSeconds?: number | null
    code?: string | null
  }) {
    super(params.message)
    this.name = 'ApiError'
    this.status = params.status
    this.kind = params.kind
    this.errors = params.errors ?? {}
    this.retryAfterSeconds = params.retryAfterSeconds ?? null
    this.code = params.code ?? null
  }

  /** First validation message for a field, if any (422 responses). */
  fieldError(field: string): string | undefined {
    return this.errors[field]?.[0]
  }
}

const DEFAULT_MESSAGES: Record<ApiErrorKind, string> = {
  network: 'Unable to reach the server. Check your connection and try again.',
  timeout: 'The request took too long. Please try again.',
  canceled: 'The request was canceled.',
  unauthorized: 'Your session has expired. Please sign in again.',
  forbidden: 'You do not have permission to perform this action.',
  not_found: 'The requested resource was not found.',
  validation: 'Some fields are invalid.',
  rate_limited: 'Too many attempts. Please wait and try again.',
  server: 'Something went wrong on our side. Please try again later.',
  unknown: 'An unexpected error occurred.',
}

function kindFromStatus(status: number): ApiErrorKind {
  if (status === 401 || status === 419) return 'unauthorized'
  if (status === 403) return 'forbidden'
  if (status === 404) return 'not_found'
  if (status === 422) return 'validation'
  if (status === 429) return 'rate_limited'
  if (status >= 500) return 'server'
  return 'unknown'
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasEnvelope<T>(body: unknown): body is ApiEnvelope<T> {
  return isRecord(body) && 'data' in body
}

export const responseService = {
  /** Return the payload, unwrapping Laravel's `{ data }` envelope when present. */
  unwrap<T>(response: AxiosResponse<unknown>): T {
    const body = response.data
    return (hasEnvelope<T>(body) ? body.data : body) as T
  },

  /** Return a paginated list (`{ data: T[], meta }`). */
  unwrapPaginated<T>(response: AxiosResponse<unknown>): Paginated<T> {
    const body = response.data
    if (hasEnvelope<T[]>(body) && Array.isArray(body.data)) {
      return { items: body.data, meta: body.meta ?? {} }
    }
    return { items: Array.isArray(body) ? (body as T[]) : [], meta: {} }
  },

  /** Convert any thrown value into an ApiError. */
  toApiError(error: unknown): ApiError {
    if (error instanceof ApiError) return error

    if (axios.isCancel(error)) {
      return new ApiError({ message: DEFAULT_MESSAGES.canceled, status: 0, kind: 'canceled' })
    }

    if (axios.isAxiosError(error)) {
      if (!error.response) {
        const kind: ApiErrorKind = error.code === 'ECONNABORTED' ? 'timeout' : 'network'
        return new ApiError({ message: DEFAULT_MESSAGES[kind], status: 0, kind })
      }

      const { status, data, headers } = error.response
      const kind = kindFromStatus(status)
      const body = isRecord(data) ? data : {}
      const message =
        typeof body.message === 'string' && body.message.length > 0
          ? body.message
          : DEFAULT_MESSAGES[kind]
      const errors = isRecord(body.errors) ? (body.errors as ValidationErrors) : undefined
      const retryAfter = Number(headers?.['retry-after'])

      return new ApiError({
        message,
        status,
        kind,
        errors,
        retryAfterSeconds: Number.isFinite(retryAfter) ? retryAfter : null,
        code: typeof body.code === 'string' ? body.code : null,
      })
    }

    return new ApiError({
      message: error instanceof Error ? error.message : DEFAULT_MESSAGES.unknown,
      status: 0,
      kind: 'unknown',
    })
  },
}
