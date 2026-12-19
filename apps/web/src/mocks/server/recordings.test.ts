import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withRecordings, type StoredRecording } from './recordings'

const ORG = 'org-test'
const T0 = Date.parse('2026-12-19T15:00:00Z')

function addRecording(id: string, transient = false) {
  withRecordings(
    ORG,
    T0,
    () => undefined,
    (org) => {
      org.recordings.push({
        id,
        title: id,
        host: 'Sara',
        hostId: 'u-admin',
        room: 'studio-b',
        startedAt: T0 - 60_000,
        stoppedAt: T0,
        state: 'queued',
        progress: 0,
        attempt: 0,
        since: T0,
        from: 0,
        transient,
      })
    },
  )
}

const read = (id: string, now: number, onFailed = vi.fn()) =>
  withRecordings(ORG, now, onFailed, (org) => org.recordings.find((r) => r.id === id)!)

const setDrive = (change: (drive: { state: string; folder: string }) => void) =>
  withRecordings(
    ORG,
    T0,
    () => undefined,
    (org) => change(org.drive),
  )

describe('recording upload worker (SRS §13.3)', () => {
  beforeEach(() => localStorage.clear())

  it('queues a finalized recording and uploads it when Drive is connected', () => {
    addRecording('a')
    expect(read('a', T0 + 1).state).toBe('uploading')
    const done = read('a', T0 + 20_000)
    expect(done.state).toBe('uploaded')
    expect(done.driveFileId).toBe('drive-a')
  })

  it('waits as Pending while Drive is not connected', () => {
    setDrive((drive) => (drive.state = 'disconnected'))
    addRecording('b')
    const waiting = read('b', T0 + 30_000)
    expect(waiting.state).toBe('queued')
    expect(waiting.error).toBe('waiting_for_drive')
  })

  it('retries a temporary failure and keeps the same file (no duplicate)', () => {
    addRecording('c', true)
    read('c', T0 + 1)
    const retrying: StoredRecording = read('c', T0 + 6_000)
    expect(retrying.state).toBe('retrying')
    expect(retrying.attempt).toBe(1)
    read('c', T0 + 6_000 + 4_001)
    const done = read('c', T0 + 40_000)
    expect(done.state).toBe('uploaded')
    expect(done.attempt).toBe(2)
    expect(done.driveFileId).toBe('drive-c')
  })

  it('fails on a full Drive or revoked access and alerts once', () => {
    setDrive((drive) => (drive.folder = 'Recordings FULL'))
    addRecording('d')
    const onFailed = vi.fn()
    read('d', T0 + 1, onFailed)
    expect(read('d', T0 + 5_000, onFailed).error).toBe('drive_full')
    read('d', T0 + 9_000, onFailed)
    expect(onFailed).toHaveBeenCalledTimes(1)

    setDrive((drive) => {
      drive.folder = 'Recordings'
      drive.state = 'connected'
    })
    addRecording('e')
    read('e', T0 + 1)
    setDrive((drive) => (drive.state = 'disconnected'))
    expect(read('e', T0 + 2_000).error).toBe('drive_revoked')
  })
})
