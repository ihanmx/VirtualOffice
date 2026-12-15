import { z } from 'zod'

const envSchema = z.object({
  VITE_APP_NAME: z.string().default('Virtual Office'),
  VITE_API_BASE_URL: z.url().default('http://localhost:8000/api/v1'),
  VITE_API_TIMEOUT_MS: z.coerce.number().int().positive().default(15000),
  VITE_WORLD_WS_URL: z.url().default('ws://localhost:4000'),
  /** Mock the API in the browser (MSW). Unset = on in dev, off in production builds. */
  VITE_API_MOCKS: z.enum(['true', 'false']).optional(),
})

const parsed = envSchema.safeParse(import.meta.env)

if (!parsed.success) {
  throw new Error(`Invalid environment configuration:\n${z.prettifyError(parsed.error)}`)
}

const mocks = parsed.data.VITE_API_MOCKS

/** Typed, validated runtime configuration. Import this instead of reading import.meta.env. */
export const env = Object.freeze({
  appName: parsed.data.VITE_APP_NAME,
  apiBaseUrl: parsed.data.VITE_API_BASE_URL,
  apiTimeoutMs: parsed.data.VITE_API_TIMEOUT_MS,
  worldWsUrl: parsed.data.VITE_WORLD_WS_URL,
  apiMocks: mocks === undefined ? import.meta.env.DEV : mocks === 'true',
  isDev: import.meta.env.DEV,
})
