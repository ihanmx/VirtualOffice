import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import type { z } from 'zod'
import { axiosInstance } from './AxiosConfig'
import { ApiError, responseService, type Paginated } from './responseService'

export interface RequestOptions<T> extends AxiosRequestConfig {
  /** Optional runtime validation of the unwrapped payload (models layer schema). */
  schema?: z.ZodType<T>
}

function validate<T>(payload: unknown, schema?: z.ZodType<T>): T {
  if (!schema) return payload as T
  const result = schema.safeParse(payload)
  if (!result.success) {
    throw new ApiError({
      message: 'The server returned data in an unexpected format.',
      status: 0,
      kind: 'unknown',
    })
  }
  return result.data
}

async function handle<T>(
  request: Promise<AxiosResponse<unknown>>,
  schema?: z.ZodType<T>,
): Promise<T> {
  const response = await request
  return validate(responseService.unwrap<unknown>(response), schema)
}

/**
 * Typed HTTP client. Used ONLY by module `services/` (see docs/ARCHITECTURE.md).
 * Every method resolves with the unwrapped payload or rejects with an ApiError.
 */
export const ApiClient = {
  get<T>(url: string, { schema, ...config }: RequestOptions<T> = {}): Promise<T> {
    return handle(axiosInstance.get(url, config), schema)
  },

  post<T, B = unknown>(
    url: string,
    body?: B,
    { schema, ...config }: RequestOptions<T> = {},
  ): Promise<T> {
    return handle(axiosInstance.post(url, body, config), schema)
  },

  /** POST whose answer also carries `meta` (e.g. a secret shown only once). */
  async postWithMeta<T, M>(
    url: string,
    body: unknown,
    { schema, meta, ...config }: RequestOptions<T> & { meta: z.ZodType<M> },
  ): Promise<{ data: T; meta: M }> {
    const response = await axiosInstance.post(url, body, config)
    const envelope = (response.data ?? {}) as { meta?: unknown }
    return {
      data: validate(responseService.unwrap<unknown>(response), schema),
      meta: validate(envelope.meta, meta),
    }
  },

  put<T, B = unknown>(
    url: string,
    body?: B,
    { schema, ...config }: RequestOptions<T> = {},
  ): Promise<T> {
    return handle(axiosInstance.put(url, body, config), schema)
  },

  patch<T, B = unknown>(
    url: string,
    body?: B,
    { schema, ...config }: RequestOptions<T> = {},
  ): Promise<T> {
    return handle(axiosInstance.patch(url, body, config), schema)
  },

  delete<T = void>(url: string, { schema, ...config }: RequestOptions<T> = {}): Promise<T> {
    return handle(axiosInstance.delete(url, config), schema)
  },

  async getPaginated<T>(
    url: string,
    { schema, ...config }: RequestOptions<T> = {},
  ): Promise<Paginated<T>> {
    const page = responseService.unwrapPaginated<unknown>(await axiosInstance.get(url, config))
    return { items: page.items.map((item) => validate(item, schema)), meta: page.meta }
  },

  /** Every item of a paginated list (Laravel: 50 per page), following `?page=` to the end. */
  async getAll<T>(url: string, options: RequestOptions<T> = {}): Promise<T[]> {
    const items: T[] = []
    for (let page = 1; page <= MAX_PAGES; page++) {
      const result = await ApiClient.getPaginated(url, {
        ...options,
        params: { ...options.params, page },
      })
      items.push(...result.items)
      if (!result.meta.last_page || page >= result.meta.last_page) break
    }
    return items
  },
}

/** Safety limit for getAll (50 × 40 = 2000 items). */
const MAX_PAGES = 40
