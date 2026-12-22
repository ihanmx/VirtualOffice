import { parseISO } from 'date-fns'
import { useTranslation } from 'react-i18next'
import type { AttendedSession } from '@/shared/types/attendance'
import { ATTENDANCE_TONES } from '@/shared/utils/attendance'
import { formatClock } from '@/shared/utils/dates'
import { formatMinutes } from '@/shared/utils/duration'
import { Button } from '../../atoms'
import { AttendanceBadge, Panel, StatusBadge } from '../../molecules'

/** "Recent sessions": your own last sessions with their final status. */
export function RecentSessionsPanel({
  sessions,
  onDetails,
}: {
  sessions: AttendedSession[]
  /** Opens a session's attendance record (sessions that have one). */
  onDetails: (session: AttendedSession) => void
}) {
  const { t, i18n } = useTranslation()
  const day = new Intl.DateTimeFormat(i18n.language, { month: 'short', day: 'numeric' })
  const clock = (time: string) => formatClock(time, i18n.language)

  // "Frontend cohort, first join 8:58 AM" · "…, connected 1h 40m" · "…, no join" · "…, 6:00 PM"
  const describe = ({ title, status, firstJoin, connectedMin, start }: AttendedSession) => {
    if (status === 'partial' && connectedMin !== undefined)
      return t('attendance.recent.connected', { title, duration: formatMinutes(connectedMin) })
    if (firstJoin) return t('attendance.recent.firstJoin', { title, time: clock(firstJoin) })
    if (status === 'absent') return t('attendance.recent.noJoin', { title })
    return start ? t('attendance.recent.at', { title, time: clock(start) }) : title
  }

  return (
    <Panel
      title={<span className="text-body-1">{t('attendance.recent.title')}</span>}
      className="border-line-strong"
    >
      <ul>
        {sessions.map((session) => (
          <li
            key={session.id}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line-subtle py-4"
          >
            <div className="min-w-0">
              <p className="text-body-2 text-fg-default">{describe(session)}</p>
              <p className="text-body-2 text-fg-slate">{day.format(parseISO(session.date))}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {session.status === 'late' && session.latenessMin ? (
                <StatusBadge tone={ATTENDANCE_TONES.late}>
                  {t('attendance.lateBy', { count: session.latenessMin })}
                </StatusBadge>
              ) : (
                <AttendanceBadge status={session.status} />
              )}
              {session.reviewRequested && (
                <StatusBadge tone="info">{t('attendance.reviewRequested')}</StatusBadge>
              )}
              {session.attendanceId && (
                <Button
                  variant="neutral"
                  size="md"
                  className="border-line-strong px-4 text-fg-slate"
                  onClick={() => onDetails(session)}
                >
                  {t('attendance.record.open')}
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
