/**
 * The organization the user is working in (SRS §11 tenant isolation).
 * Sent as a header on every request; the server must still check membership.
 * Only an id is stored — it is not a secret.
 */

export const ORGANIZATION_HEADER = 'X-Organization-Id'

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

  /** Subscribe to changes. Returns an unsubscribe function. */
  subscribe(listener: Listener): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}
