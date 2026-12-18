import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { useSession } from '@/modules/auth'
import { attendanceApi } from '../api/attendance.api'
import type { TrackerStatus } from '../types/attendance.types'
import { AttendanceTracker } from '../utils/AttendanceTracker'

const idle = (): TrackerStatus => 'idle'
const noSubscription = () => () => {}

/**
 * Counts attendance while the component is mounted (the office page): join, heartbeats, leave.
 * One tab per browser and organization counts; closing the tab sends `leave`, going offline and
 * back is handled (SRS §5.2, §5.4). Returns what the tracker is doing, for a status badge.
 */
export function useAttendanceTracker(enabled = true): TrackerStatus {
  const { organization } = useSession()
  const organizationId = organization?.id

  const tracker = useMemo(
    () =>
      organizationId
        ? new AttendanceTracker({
            lockName: `vo-attendance:${organizationId}`,
            api: attendanceApi,
            locks: typeof navigator !== 'undefined' ? navigator.locks : undefined,
          })
        : null,
    [organizationId],
  )

  useEffect(() => {
    if (!tracker || !enabled) return
    tracker.start()
    const online = () => tracker.wake()
    const offline = () => tracker.markOffline()
    const pageHide = () => tracker.stop()
    // Back from the browser's back/forward cache: count again.
    const pageShow = (event: PageTransitionEvent) => event.persisted && tracker.start()
    window.addEventListener('online', online)
    window.addEventListener('offline', offline)
    window.addEventListener('pagehide', pageHide)
    window.addEventListener('pageshow', pageShow)
    return () => {
      window.removeEventListener('online', online)
      window.removeEventListener('offline', offline)
      window.removeEventListener('pagehide', pageHide)
      window.removeEventListener('pageshow', pageShow)
      tracker.stop()
    }
  }, [tracker, enabled])

  return useSyncExternalStore(tracker?.subscribe ?? noSubscription, tracker?.getStatus ?? idle)
}
