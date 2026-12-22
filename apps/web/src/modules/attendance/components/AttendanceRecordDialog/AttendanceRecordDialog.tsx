import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { AttendanceBadge, Detail, DetailsDialog, Timeline } from '@/shared/components/molecules'
import { attendanceLabelKey } from '@/shared/utils/attendance'
import { isolate } from '@/shared/utils/bidi'
import { formatDateTime, formatDateTimeRange } from '@/shared/utils/dates'
import { formatMinutes } from '@/shared/utils/duration'
import { useAttendanceRecord } from '../../hooks/useAttendanceRecord'
import { toAppStatus } from '../../schema/attendance.schema'
import { minutes } from '../../utils/attendance.mappers'
import { toAttendanceTimeline, type TimelineEntry } from '../../utils/attendanceTimeline'

export interface AttendanceRecordDialogProps {
  attendanceId: string
  /** Whose record or which session it is, known before the record loads. */
  title: string
  onClose: () => void
}

/**
 * One attendance record: status, lateness, confirmed connected time, and what happened in order.
 * The backend allows it to organization admins and the member themself, not to mentors for their
 * students.
 */
export function AttendanceRecordDialog({
  attendanceId,
  title,
  onClose,
}: AttendanceRecordDialogProps) {
  const { t, i18n } = useTranslation()
  const { organization } = useSession()
  const { data: record, isPending, isError, refetch } = useAttendanceRecord(attendanceId)
  const timeZone = organization?.timezone ?? 'UTC'
  const dateTime = (iso: string) => formatDateTime(iso, i18n.language, timeZone)
  const entries = record ? toAttendanceTimeline(record) : []

  const describe = (entry: TimelineEntry) => {
    if (entry.kind !== 'corrected') return t(`attendance.record.events.${entry.kind}`)
    const status = t(attendanceLabelKey(entry.status))
    return entry.previous
      ? t('attendance.record.correctedFrom', {
          from: t(attendanceLabelKey(entry.previous)),
          to: status,
        })
      : t('attendance.record.correctedTo', { to: status })
  }

  return (
    <DetailsDialog
      title={title || t('attendance.record.title')}
      timeZone={timeZone}
      onClose={onClose}
      isPending={isPending}
      isError={isError}
      onRetry={() => void refetch()}
      loadingLabel={t('attendance.record.loading')}
      errorMessage={t('attendance.record.loadFailed')}
    >
      {record && (
        <div className="flex flex-col gap-6">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label={t('attendance.columns.scheduled')}>
              {formatDateTimeRange(
                record.scheduled_session.starts_at,
                record.scheduled_session.ends_at,
                i18n.language,
                timeZone,
              )}
            </Detail>
            <Detail label={t('attendance.columns.status')}>
              <AttendanceBadge status={toAppStatus(record.status)} final={!!record.finalized_at} />
            </Detail>
            <Detail label={t('attendance.columns.lateness')}>
              {t('common.minutes', { count: minutes(record.counted_late_seconds) })}
            </Detail>
            <Detail label={t('attendance.record.connected')}>
              {formatMinutes(minutes(record.connected_seconds))}
            </Detail>
          </dl>

          <section aria-labelledby="attendance-timeline">
            <h3 id="attendance-timeline" className="text-body-1 font-semibold text-fg-default">
              {t('attendance.record.timeline')}
            </h3>
            {entries.length === 0 ? (
              <p className="mt-2 text-body-2 text-fg-slate">{t('attendance.record.empty')}</p>
            ) : (
              <Timeline
                label={t('attendance.record.timeline')}
                className="mt-4"
                items={entries.map((entry) => ({
                  id: entry.id,
                  content: (
                    <>
                      <p className="text-body-2 text-fg-default">{describe(entry)}</p>
                      {entry.kind === 'corrected' && (
                        <>
                          {entry.by && (
                            <p className="text-body-3 text-fg-slate">
                              {t('attendance.correctedBy', { name: isolate(entry.by) })}
                            </p>
                          )}
                          {entry.reason && (
                            <p dir="auto" className="text-body-3 break-words text-fg-default">
                              {entry.reason}
                            </p>
                          )}
                        </>
                      )}
                      <p className="text-body-3 text-fg-slate">{dateTime(entry.at)}</p>
                    </>
                  ),
                }))}
              />
            )}
          </section>
        </div>
      )}
    </DetailsDialog>
  )
}
