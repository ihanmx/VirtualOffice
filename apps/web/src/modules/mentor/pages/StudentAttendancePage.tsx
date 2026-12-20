import { format } from 'date-fns'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAttendanceList, useRequestReview } from '@/modules/attendance'
import { useSession } from '@/modules/auth'
import { Alert, AsyncContent, PageHeader, StatCard } from '@/shared/components/molecules'
import {
  AttendanceCorrectionDialog,
  AttendanceTable,
  ExportButton,
} from '@/shared/components/organisms'
import type { AttendanceRecord } from '@/shared/types/attendance'
import { attendanceExportColumns } from '@/shared/utils/attendance'
import type { ExportDocument } from '@/shared/utils/export'
import { useToday } from '@/shared/hooks/useToday'
import { attendanceLabelKey } from '@/shared/utils/attendance'
import { formatMinutes } from '@/shared/utils/duration'
import { useMentorship } from '../api/mentorship.api'

/**
 * Students' attendance — source: docs/ui/03-mentor-dashboard/Student attendance.png.
 * The mentor's cohort today, from the API (GET /attendance); statuses are computed by the server.
 */
const NO_RECORDS: AttendanceRecord[] = []

export function StudentAttendancePage() {
  const { t } = useTranslation()
  const { organization } = useSession()
  const [requesting, setRequesting] = useState<AttendanceRecord | null>(null)
  const day = format(useToday(), 'yyyy-MM-dd')
  const filters = useMemo(() => ({ from: day, to: day }), [day])
  // The server returns only this mentor's students.
  const list = useAttendanceList(filters)
  const records = useMemo(
    () => (list.data ?? NO_RECORDS).filter((record) => record.role === 'student'),
    [list.data],
  )
  const mentorship = useMentorship()
  const cohort = { name: mentorship.data?.teams[0]?.name ?? organization?.name ?? '' }
  const review = useRequestReview()

  const stats = useMemo(() => {
    const count = (...statuses: AttendanceRecord['status'][]) =>
      records.filter((record) => statuses.includes(record.status)).length
    const connected = records.filter((record) => record.connectedMin > 0)
    const avg = connected.length
      ? Math.round(connected.reduce((sum, r) => sum + r.connectedMin, 0) / connected.length)
      : 0
    // Not joined yet is not Absent until the session is over (SRS §5.3).
    const absent = records.filter((r) => r.status === 'absent' && r.final !== false).length
    return { present: count('onTime', 'late'), late: count('late'), absent, avg }
  }, [records])

  const exportDoc = useMemo<ExportDocument<AttendanceRecord>>(
    () => ({
      title: t('mentor.attendance.title'),
      subtitle: t('mentor.attendance.subtitle', { cohort: cohort.name }),
      filename: 'student-attendance',
      organization: organization?.name,
      timezone: organization?.timezone,
      rows: records,
      columns: attendanceExportColumns(t, t('roles.student')),
    }),
    [records, organization, t, cohort.name],
  )

  const requestEdit = useMemo(
    () => ({
      label: t('mentor.attendance.requestEdit'),
      onClick: (record: AttendanceRecord) => setRequesting(record),
    }),
    [t],
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('mentor.attendance.title')}
        subtitle={t('mentor.attendance.subtitle', { cohort: cohort.name })}
        actions={<ExportButton document={exportDoc} />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          size="sm"
          className="min-h-27"
          label={t('mentor.attendance.stats.present')}
          value={stats.present}
          footnote={
            <span className="text-fg-success">
              {t('mentor.home.stats.of', { count: records.length })}
            </span>
          }
        />
        <StatCard
          size="sm"
          className="min-h-27"
          label={t('attendance.status.late')}
          value={stats.late}
        />
        <StatCard
          size="sm"
          className="min-h-27"
          label={t('attendance.status.absent')}
          value={stats.absent}
        />
        <StatCard
          size="sm"
          className="min-h-27"
          label={t('mentor.attendance.stats.avgConnected')}
          value={formatMinutes(stats.avg)}
        />
      </div>

      <section className="rounded-24 border border-line-strong bg-surface p-4 sm:p-5">
        {review.isError && (
          <Alert tone="error" className="mb-4">
            {review.error.message}
          </Alert>
        )}
        <AsyncContent
          isPending={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          loadingLabel={t('attendance.loading')}
          errorMessage={t('attendance.loadFailed')}
        >
          <AttendanceTable
            label={t('mentor.attendance.title')}
            memberHeader={t('roles.student')}
            records={records}
            action={requestEdit}
            variant="lines"
          />
        </AsyncContent>
      </section>

      {requesting && (
        <AttendanceCorrectionDialog
          status={requesting.status}
          title={t('mentor.attendance.requestDialog.title', { name: requesting.name })}
          description={t('mentor.attendance.requestDialog.description')}
          submitLabel={t('mentor.attendance.requestDialog.send')}
          onClose={() => setRequesting(null)}
          onSubmit={({ status, reason }) => {
            setRequesting(null)
            if (!requesting.attendanceId) return
            // The request carries the proposed status in its reason (the API takes a reason only).
            review.mutate({
              attendanceId: requesting.attendanceId,
              reason: `${t(attendanceLabelKey(status))}: ${reason}`,
            })
          }}
        />
      )}
    </div>
  )
}
