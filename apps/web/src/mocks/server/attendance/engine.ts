/**
 * MOCK BACKEND — the attendance rules of SRS §5, as Laravel will run them on the server.
 * Pure functions (no storage, no clock): easy to test against the SRS §13.1 acceptance cases.
 * All times are epoch milliseconds stamped by the server (Appendix B: never the client's clock).
 */

export type AttendanceEventType = 'join' | 'heartbeat' | 'leave'

export interface AttendanceEvent {
  type: AttendanceEventType
  at: number
}

export interface AttendancePolicy {
  graceMin: number
  heartbeatSec: number
  /** No signal for this long = disconnected (a few heartbeats; hidden tabs beat ~once a minute). */
  timeoutSec: number
  /** Absent / Partial are final only this long after the session ends (SRS §5.3). */
  verificationWindowMin: number
  /** Below this share of the scheduled time = Partial (organization minimum attendance). */
  minimumPercent: number
}

export const DEFAULT_POLICY: AttendancePolicy = {
  graceMin: 10,
  heartbeatSec: 30,
  timeoutSec: 90,
  verificationWindowMin: 15,
  minimumPercent: 80,
}

export interface AttendanceResult {
  firstJoin: number | null
  rawLatenessMin: number
  countedLatenessMin: number
  connectedMin: number
  disconnects: number
  status: 'onTime' | 'late' | 'absent' | 'partial'
  /** False while the session (plus verification window) is still running. */
  final: boolean
}

const MINUTE = 60_000

type Interval = [start: number, end: number]

/**
 * Connected intervals from the event stream. A gap longer than the timeout closes the interval at
 * the last signal (a disconnect); the next signal opens a new one (a reconnect). Going quiet after
 * the session has ended is leaving, not a disconnect.
 */
function connectedIntervals(
  events: AttendanceEvent[],
  policy: AttendancePolicy,
  sessionEnd: number,
  now: number,
): { intervals: Interval[]; disconnects: number } {
  const timeout = policy.timeoutSec * 1000
  const sorted = [...events].sort((a, b) => a.at - b.at)
  const intervals: Interval[] = []
  let open: number | null = null
  let lastSeen = 0
  let disconnects = 0

  for (const event of sorted) {
    if (open !== null && event.at - lastSeen > timeout) {
      intervals.push([open, lastSeen])
      open = null
      if (lastSeen < sessionEnd) disconnects += 1
    }
    if (event.type === 'leave') {
      if (open !== null) intervals.push([open, event.at])
      open = null
      continue
    }
    if (open === null) open = event.at
    lastSeen = event.at
  }

  if (open !== null) {
    if (now - lastSeen > timeout) {
      intervals.push([open, lastSeen])
      if (lastSeen + timeout < sessionEnd) disconnects += 1
    } else {
      intervals.push([open, now])
    }
  }
  return { intervals, disconnects }
}

/** Total length of the union of intervals, clipped to [from, to] — overlaps count once. */
function unionLength(intervals: Interval[], from: number, to: number): number {
  const clipped = intervals
    .map(([s, e]): Interval => [Math.max(s, from), Math.min(e, to)])
    .filter(([s, e]) => e > s)
    .sort((a, b) => a[0] - b[0])
  let total = 0
  let current: Interval | null = null
  for (const [s, e] of clipped) {
    if (current && s <= current[1]) current[1] = Math.max(current[1], e)
    else {
      if (current) total += current[1] - current[0]
      current = [s, e]
    }
  }
  if (current) total += current[1] - current[0]
  return total
}

/**
 * One member's result for one scheduled session.
 * Raw lateness = max(0, first verified join − start); counted = max(0, raw − grace) (SRS §5.3).
 */
export function computeAttendance(
  session: { start: number; end: number },
  events: AttendanceEvent[],
  policy: AttendancePolicy,
  now: number,
): AttendanceResult {
  const final = now >= session.end + policy.verificationWindowMin * MINUTE
  const joins = events.filter((e) => e.type !== 'leave').map((e) => e.at)
  const firstJoin = joins.length ? Math.min(...joins) : null

  if (firstJoin === null) {
    return {
      firstJoin: null,
      rawLatenessMin: 0,
      countedLatenessMin: 0,
      connectedMin: 0,
      disconnects: 0,
      status: 'absent',
      final,
    }
  }

  const rawLatenessMin = Math.max(0, Math.floor((firstJoin - session.start) / MINUTE))
  const countedLatenessMin = Math.max(0, rawLatenessMin - policy.graceMin)
  const { intervals, disconnects } = connectedIntervals(events, policy, session.end, now)
  const connectedMin = Math.floor(unionLength(intervals, session.start, session.end) / MINUTE)
  const scheduledMin = (session.end - session.start) / MINUTE

  let status: AttendanceResult['status'] = countedLatenessMin > 0 ? 'late' : 'onTime'
  if (final && connectedMin < (scheduledMin * policy.minimumPercent) / 100) status = 'partial'

  return { firstJoin, rawLatenessMin, countedLatenessMin, connectedMin, disconnects, status, final }
}
