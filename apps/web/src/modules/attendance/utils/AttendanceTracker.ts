import { ApiError } from '@/services/api'
import type { JoinResponse, TrackerStatus } from '../types/attendance.types'

export interface TrackerApi {
  join(): Promise<JoinResponse>
  heartbeat(): Promise<void>
  leave(): Promise<void>
}

export interface TrackerOptions {
  /** Lock name: one tab per browser counts (SRS §5.4: no double time from several tabs). */
  lockName: string
  api: TrackerApi
  /** Web Locks API; when missing (old browsers, tests) every tab counts and the server merges. */
  locks?: LockManager
  /** How often to retry a failed join, or ask again when no session is scheduled yet. */
  retryMs?: number
  recheckMs?: number
}

/**
 * Sends the attendance signals while the user is in the office: `join` once, then a `heartbeat`
 * every few seconds (interval set by the server), `leave` when they go. Times are never sent —
 * the server stamps each signal (SRS Appendix B) and works out lateness and connected time.
 *
 * Offline → it keeps trying; the server sees the gap as a disconnect and the next signal as the
 * reconnect, so time is never counted twice (SRS §5.4).
 */
export class AttendanceTracker {
  private status: TrackerStatus = 'idle'
  private readonly listeners = new Set<() => void>()
  private running = false
  private joined = false
  private heartbeatMs = 30_000
  private timer: ReturnType<typeof setTimeout> | null = null
  private releaseLock: (() => void) | null = null
  private abortWait: AbortController | null = null

  private readonly options: TrackerOptions

  constructor(options: TrackerOptions) {
    this.options = options
  }

  getStatus = (): TrackerStatus => this.status

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  start(): void {
    if (this.running) return
    this.running = true
    const { locks, lockName } = this.options

    if (!locks) {
      void this.join()
      return
    }
    this.setStatus('waiting')
    this.abortWait = new AbortController()
    locks
      .request(lockName, { signal: this.abortWait.signal }, () => {
        if (!this.running) return undefined
        // Hold the lock until stop(); another tab takes over when this one goes.
        return new Promise<void>((resolve) => {
          this.releaseLock = resolve
          void this.join()
        })
      })
      .catch(() => {
        // Aborted while waiting (stopped before getting the lock): nothing to do.
      })
  }

  /** Leave and let another tab take over. */
  stop(): void {
    if (!this.running) return
    this.running = false
    this.clearTimer()
    this.abortWait?.abort()
    if (this.joined) void this.options.api.leave().catch(() => {})
    this.joined = false
    this.releaseLock?.()
    this.releaseLock = null
    this.setStatus('stopped')
  }

  /** Back online: send a signal now instead of waiting for the next beat. */
  wake(): void {
    if (!this.running || this.status === 'waiting') return
    this.clearTimer()
    void (this.joined ? this.beat() : this.join())
  }

  markOffline(): void {
    if (this.running && this.status !== 'waiting') this.setStatus('offline')
  }

  private async join(): Promise<void> {
    if (!this.running) return
    this.setStatus('joining')
    try {
      const response = await this.options.api.join()
      if (!this.running) return
      this.heartbeatMs = response.heartbeat_seconds * 1000
      if (!response.tracking) {
        this.joined = false
        this.setStatus('notScheduled')
        this.schedule(() => this.join(), this.options.recheckMs ?? 5 * 60_000)
        return
      }
      this.joined = true
      this.setStatus('counting')
      this.schedule(() => this.beat(), this.heartbeatMs)
    } catch {
      if (!this.running) return
      this.setStatus('offline')
      this.schedule(() => this.join(), this.options.retryMs ?? 10_000)
    }
  }

  private async beat(): Promise<void> {
    if (!this.running) return
    try {
      await this.options.api.heartbeat()
      if (!this.running) return
      this.setStatus('counting')
      this.schedule(() => this.beat(), this.heartbeatMs)
    } catch (error) {
      if (!this.running) return
      // 409: the server has no join for us today (e.g. a new day) — join again.
      if (error instanceof ApiError && error.status === 409) {
        this.joined = false
        void this.join()
        return
      }
      this.setStatus('offline')
      this.schedule(() => this.beat(), this.heartbeatMs)
    }
  }

  private schedule(task: () => Promise<void>, ms: number): void {
    this.clearTimer()
    this.timer = setTimeout(() => void task(), ms)
  }

  private clearTimer(): void {
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
  }

  private setStatus(status: TrackerStatus): void {
    if (status === this.status) return
    this.status = status
    this.listeners.forEach((listener) => listener())
  }
}
