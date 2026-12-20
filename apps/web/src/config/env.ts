import { z } from 'zod'

const envSchema = z.object({
  VITE_APP_NAME: z.string().default('Virtual Office'),
  VITE_API_BASE_URL: z.url().default('http://localhost:8000/api/v1'),
  VITE_API_TIMEOUT_MS: z.coerce.number().int().positive().default(15000),
  /** Optional override of the world server URL the API returns (dev: the Vite /world proxy). */
  VITE_WORLD_WS_URL: z.url().optional(),
  /** LiveKit (audio / video / screen share) — docs/api/media-contract.md. */
  VITE_LIVEKIT_URL: z.url().default('ws://localhost:7880'),
  /** Mock the API in the browser (MSW). Only when set to `true`. */
  VITE_API_MOCKS: z.enum(['true', 'false']).optional(),
  /**
   * How the session is carried (docs/PLAN.md FE-1):
   * `cookie` = Laravel Sanctum SPA session cookie + CSRF; `token` = API token in storage + Bearer.
   */
  VITE_AUTH_MODE: z.enum(['cookie', 'token']).default('cookie'),
  /** Cookie mode: endpoint that sets the CSRF cookie. Default: `<API origin>/sanctum/csrf-cookie`. */
  VITE_CSRF_COOKIE_URL: z.url().optional(),
  /** Laravel Reverb (WebSocket server, Pusher protocol) — docs/api/realtime-contract.md. */
  VITE_REVERB_APP_KEY: z.string().min(1).default('cirvo-local'),
  VITE_REVERB_HOST: z.string().min(1).default('localhost'),
  VITE_REVERB_PORT: z.coerce.number().int().positive().default(8080),
  VITE_REVERB_SCHEME: z.enum(['http', 'https']).default('http'),
  /** Private channel authorization. Default: `<API origin>/broadcasting/auth`. */
  VITE_BROADCAST_AUTH_URL: z.url().optional(),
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
  livekitUrl: parsed.data.VITE_LIVEKIT_URL,
  /** Off unless `VITE_API_MOCKS=true`: the real backend is the source of truth. */
  apiMocks: mocks === 'true',
  authMode: parsed.data.VITE_AUTH_MODE,
  csrfCookieUrl:
    parsed.data.VITE_CSRF_COOKIE_URL ??
    `${new URL(parsed.data.VITE_API_BASE_URL).origin}/sanctum/csrf-cookie`,
  reverb: {
    key: parsed.data.VITE_REVERB_APP_KEY,
    host: parsed.data.VITE_REVERB_HOST,
    port: parsed.data.VITE_REVERB_PORT,
    tls: parsed.data.VITE_REVERB_SCHEME === 'https',
  },
  broadcastAuthUrl:
    parsed.data.VITE_BROADCAST_AUTH_URL ??
    `${new URL(parsed.data.VITE_API_BASE_URL).origin}/broadcasting/auth`,
  isDev: import.meta.env.DEV,
})
