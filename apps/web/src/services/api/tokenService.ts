/**
 * The only place that reads or writes the auth token. Used in token mode only
 * (`VITE_AUTH_MODE=token`, see sessionStrategy.ts); cookie mode stores nothing in the browser.
 */

const STORAGE_KEY = 'vo.auth.token'

type TokenListener = (token: string | null) => void

const listeners = new Set<TokenListener>()

function readPersisted(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function writePersisted(token: string | null): void {
  try {
    if (token) window.localStorage.setItem(STORAGE_KEY, token)
    else window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage unavailable (private mode / quota): the in-memory token still works for this tab.
  }
}

let currentToken: string | null = readPersisted()

function notify(): void {
  listeners.forEach((listener) => listener(currentToken))
}

export const tokenService = {
  getToken(): string | null {
    return currentToken
  },

  hasToken(): boolean {
    return currentToken !== null
  },

  setToken(token: string): void {
    currentToken = token
    writePersisted(token)
    notify()
  },

  clearToken(): void {
    if (currentToken === null) return
    currentToken = null
    writePersisted(null)
    notify()
  },

  /** Subscribe to token changes. Returns an unsubscribe function. */
  subscribe(listener: TokenListener): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}
