/**
 * The organization the user is working in (SRS §11 tenant isolation).
 * The backend scopes data by URL: `/orgs/{organization}/…` (see `orgPath`); the server still
 * checks membership. Only an id is stored — it is not a secret.
 */

const STORAGE_KEY = 'vo.activeOrganization'

type Listener = (organizationId: string | null) => void

const listeners = new Set<Listener>()

function read(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

let current: string | null = read()

export const organizationContext = {
  get(): string | null {
    return current
  },

  set(organizationId: string | null): void {
    if (organizationId === current) return
    current = organizationId
    try {
      if (organizationId) window.localStorage.setItem(STORAGE_KEY, organizationId)
      else window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Storage unavailable: the in-memory value still works for this tab.
    }
    listeners.forEach((listener) => listener(current))
  },

  /** `/orgs/{active organization}{path}` — every organization endpoint lives under it. */
  path(path = ''): string {
    if (!current) throw new Error('No active organization.')
    return `/orgs/${encodeURIComponent(current)}${path}`
  },

  /** Subscribe to changes. Returns an unsubscribe function. */
  subscribe(listener: Listener): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}
