import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/services/api'
import { AttendanceTracker, type TrackerApi } from './AttendanceTracker'

function fakeApi(overrides: Partial<TrackerApi> = {}) {
  return {
    join: vi.fn().mockResolvedValue({ tracking: true, heartbeat_seconds: 30 }),
    heartbeat: vi.fn().mockResolvedValue(undefined),
    leave: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  }
}

/** Minimal Web Locks: one holder per name, others wait in order. */
function fakeLocks(): LockManager {
  const queues = new Map<string, (() => void)[]>()
  return {
    request: ((name: string, options: LockOptions, callback: () => Promise<void>) =>
      new Promise<void>((resolve, reject) => {
        const queue = queues.get(name) ?? []
        queues.set(name, queue)
        const grant = () =>
          void Promise.resolve(callback()).then(() => {
            queue.shift()
            queue[0]?.()
            resolve()
          })
        options.signal?.addEventListener('abort', () => {
          const index = queue.indexOf(grant)
          if (index > 0) queue.splice(index, 1)
          reject(new DOMException('aborted', 'AbortError'))
        })
        queue.push(grant)
        if (queue.length === 1) grant()
      })) as LockManager['request'],
    query: vi.fn(),
  } as unknown as LockManager
}

const flush = () => vi.advanceTimersByTimeAsync(0)

describe('AttendanceTracker', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('joins, beats at the interval the server gives, and leaves', async () => {
    const api = fakeApi()
    const tracker = new AttendanceTracker({ lockName: 't', api })
    tracker.start()
    await flush()
    expect(api.join).toHaveBeenCalledTimes(1)
    expect(tracker.getStatus()).toBe('counting')

    await vi.advanceTimersByTimeAsync(90_000)
    expect(api.heartbeat).toHaveBeenCalledTimes(3)

    tracker.stop()
    expect(api.leave).toHaveBeenCalledTimes(1)
    expect(tracker.getStatus()).toBe('stopped')
  })

  it('reports when there is no session to count, and asks again later', async () => {
    const api = fakeApi({
      join: vi.fn().mockResolvedValue({ tracking: false, heartbeat_seconds: 30 }),
    })
    const tracker = new AttendanceTracker({ lockName: 't', api, recheckMs: 60_000 })
    tracker.start()
    await flush()
    expect(tracker.getStatus()).toBe('notScheduled')
    expect(api.heartbeat).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(api.join).toHaveBeenCalledTimes(2)
    tracker.stop()
    expect(api.leave).not.toHaveBeenCalled()
  })

  it('goes offline when signals fail and recovers when they work again', async () => {
    const heartbeat = vi
      .fn()
      .mockRejectedValueOnce(new ApiError({ message: 'x', status: 0, kind: 'network' }))
    const api = fakeApi({ heartbeat: heartbeat.mockResolvedValue(undefined) })
    const tracker = new AttendanceTracker({ lockName: 't', api })
    tracker.start()
    await flush()
    await vi.advanceTimersByTimeAsync(30_000)
    expect(tracker.getStatus()).toBe('offline')
    tracker.wake()
    await flush()
    expect(tracker.getStatus()).toBe('counting')
    tracker.stop()
  })

  it('joins again when the server answers 409 (no join today)', async () => {
    const api = fakeApi({
      heartbeat: vi
        .fn()
        .mockRejectedValueOnce(new ApiError({ message: 'x', status: 409, kind: 'unknown' })),
    })
    const tracker = new AttendanceTracker({ lockName: 't', api })
    tracker.start()
    await flush()
    await vi.advanceTimersByTimeAsync(30_000)
    expect(api.join).toHaveBeenCalledTimes(2)
    tracker.stop()
  })

  it('counts in one tab only; the second tab takes over when the first leaves', async () => {
    const locks = fakeLocks()
    const first = fakeApi()
    const second = fakeApi()
    const tabA = new AttendanceTracker({ lockName: 'office', api: first, locks })
    const tabB = new AttendanceTracker({ lockName: 'office', api: second, locks })
    tabA.start()
    tabB.start()
    await flush()
    expect(tabA.getStatus()).toBe('counting')
    expect(tabB.getStatus()).toBe('waiting')
    expect(second.join).not.toHaveBeenCalled()

    tabA.stop()
    await flush()
    expect(second.join).toHaveBeenCalledTimes(1)
    expect(tabB.getStatus()).toBe('counting')
    tabB.stop()
  })
})
