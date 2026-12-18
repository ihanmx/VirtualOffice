import { describe, expect, it } from 'vitest'
import { computeAttendance, DEFAULT_POLICY, type AttendanceEvent } from './engine'

const MIN = 60_000
/** Session 6:00 PM – 10:00 PM on an arbitrary day; times below are minutes after 6:00 PM. */
const START = Date.UTC(2026, 11, 19, 15, 0) // 18:00 in Asia/Riyadh
const session = { start: START, end: START + 240 * MIN }
const at = (minutes: number) => START + minutes * MIN

/** A join at `from` with heartbeats every 30 s until `to` (minutes after 6:00 PM). */
function connected(from: number, to: number): AttendanceEvent[] {
  const events: AttendanceEvent[] = [{ type: 'join', at: at(from) }]
  for (let t = from * MIN + 30_000; t <= to * MIN; t += 30_000) {
    events.push({ type: 'heartbeat', at: START + t })
  }
  return events
}

const afterSession = at(240 + 20)

describe('attendance engine — SRS §13.1', () => {
  it('6:07 PM arrival with a 10-minute grace is On time with zero counted lateness', () => {
    const result = computeAttendance(session, connected(7, 240), DEFAULT_POLICY, afterSession)
    expect(result).toMatchObject({ status: 'onTime', rawLatenessMin: 7, countedLatenessMin: 0 })
  })

  it('6:15 PM arrival is Late with five minutes counted lateness', () => {
    const result = computeAttendance(session, connected(15, 240), DEFAULT_POLICY, afterSession)
    expect(result).toMatchObject({ status: 'late', countedLatenessMin: 5 })
  })

  it('a disconnect and reconnect is not double-counted', () => {
    // Connected 0–100, gap of 20 min, back 120–240: 220 connected minutes, one disconnect.
    const events = [...connected(0, 100), ...connected(120, 240)]
    const result = computeAttendance(session, events, DEFAULT_POLICY, afterSession)
    expect(result.connectedMin).toBe(220)
    expect(result.disconnects).toBe(1)
  })

  it('two tabs sending at the same time count the time once', () => {
    const events = [...connected(0, 240), ...connected(0, 240)]
    const result = computeAttendance(session, events, DEFAULT_POLICY, afterSession)
    expect(result.connectedMin).toBe(240)
  })

  it('a schedule alone never creates a present event', () => {
    const during = computeAttendance(session, [], DEFAULT_POLICY, at(60))
    expect(during).toMatchObject({ status: 'absent', final: false, firstJoin: null })
  })

  it('Absent is final only after the session and its verification window', () => {
    expect(computeAttendance(session, [], DEFAULT_POLICY, at(250)).final).toBe(false)
    expect(computeAttendance(session, [], DEFAULT_POLICY, at(256)).final).toBe(true)
  })
})

describe('attendance engine — connected time', () => {
  it('counts only time inside the session (early join, stay late)', () => {
    const result = computeAttendance(session, connected(-30, 270), DEFAULT_POLICY, at(300))
    expect(result).toMatchObject({ connectedMin: 240, rawLatenessMin: 0, status: 'onTime' })
  })

  it('closes at an explicit leave', () => {
    const events: AttendanceEvent[] = [...connected(0, 60), { type: 'leave', at: at(60) }]
    expect(computeAttendance(session, events, DEFAULT_POLICY, at(90)).connectedMin).toBe(60)
  })

  it('keeps an open connection counting up to now while heartbeats arrive', () => {
    expect(computeAttendance(session, connected(0, 45), DEFAULT_POLICY, at(45)).connectedMin).toBe(
      45,
    )
  })

  it('is Partial after the session when connected time is under the minimum', () => {
    const result = computeAttendance(session, connected(0, 120), DEFAULT_POLICY, afterSession)
    expect(result).toMatchObject({ status: 'partial', connectedMin: 120, final: true })
  })
})
