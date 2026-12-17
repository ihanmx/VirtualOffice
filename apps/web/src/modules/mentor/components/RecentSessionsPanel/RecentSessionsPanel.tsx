import { parseISO } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { AttendanceBadge, Panel, StatusBadge } from '@/shared/components/molecules'
import { ATTENDANCE_TONES } from '@/shared/utils/attendance'
import { formatClock } from '@/shared/utils/dates'
import type { AttendedSession } from '../../types/mentor.types'

/** "Recent sessions": the mentor's own last sessions with their final status. */
export function RecentSessionsPanel({ sessions }: { sessions: AttendedSession[] }) {
  const { t, i18n } = useTranslation()
  const day = new Intl.DateTimeFormat(i18n.language, { month: 'short', day: 'numeric' })

  return (
    <Panel
      title={<span className="text-body-1">{t('mentor.myAttendance.recent')}</span>}
      className="border-line-strong"
    >
      <ul>
        {sessions.map((session) => (
          <li
            key={session.id}
            className="flex items-center justify-between gap-4 border-b border-line-subtle py-4"
          >
            <div className="min-w-0">
              <p className="truncate text-body-2 text-fg-default">
                {t('mentor.myAttendance.sessionAt', {
                  title: session.title,
                  time: formatClock(session.start, i18n.language),
                })}
              </p>
              <p className="text-body-2 text-fg-slate">{day.format(parseISO(session.date))}</p>
            </div>
            {session.status === 'late' && session.latenessMin ? (
              <StatusBadge tone={ATTENDANCE_TONES.late}>
                {t('attendance.lateBy', { count: session.latenessMin })}
              </StatusBadge>
            ) : (
              <AttendanceBadge status={session.status} />
            )}
          </li>
        ))}
      </ul>
    </Panel>
  )
}
