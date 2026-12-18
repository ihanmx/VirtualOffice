/**
 * MOCK BACKEND STATE — what Laravel keeps on the server: the session, the CSRF token and API
 * tokens. Kept in localStorage under `vo.mock.server.*` so it survives a page reload, like a real
 * server session would. The app itself never reads these keys.
 */

const KEYS = {
  session: 'vo.mock.server.session',
  csrf: 'vo.mock.server.csrf',
  tokens: 'vo.mock.server.tokens',
} as const

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown): void {
  if (value === null) window.localStorage.removeItem(key)
  else window.localStorage.setItem(key, JSON.stringify(value))
}

function randomToken(): string {
  return crypto.randomUUID().replaceAll('-', '')
}

export const mockServer = {
  /* ---- Cookie mode: one session per browser (Sanctum SPA) ---- */
  sessionUserId: (): string | null => read<string | null>(KEYS.session, null),
  startSession: (userId: string) => write(KEYS.session, userId),
  endSession: () => write(KEYS.session, null),

  /** Like `GET /sanctum/csrf-cookie`: a new token, also set as the readable XSRF-TOKEN cookie. */
  issueCsrf(): string {
    const token = randomToken()
    write(KEYS.csrf, token)
    document.cookie = `XSRF-TOKEN=${token}; path=/; SameSite=Lax`
    return token
  },
  csrfMatches: (header: string | null) => !!header && header === read(KEYS.csrf, null),

  /* ---- Token mode: API tokens (Sanctum personal access tokens) ---- */
  issueToken(userId: string): string {
    const token = `mock_${randomToken()}`
    write(KEYS.tokens, { ...read<Record<string, string>>(KEYS.tokens, {}), [token]: userId })
    return token
  },
  tokenUserId: (token: string) => read<Record<string, string>>(KEYS.tokens, {})[token] ?? null,
  revokeToken(token: string) {
    const tokens = read<Record<string, string>>(KEYS.tokens, {})
    delete tokens[token]
    write(KEYS.tokens, tokens)
  },
}
