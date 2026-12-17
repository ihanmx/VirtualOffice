import { Download } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { CsvPreviewDialog, PageHeader, StatCard } from '@/shared/components/molecules'
import { AttendanceCorrectionDialog, AttendanceTable } from '@/shared/components/organisms'
import type { AttendanceRecord } from '@/shared/types/attendance'
import { attendanceCsvRow } from '@/shared/utils/attendance'
import { toCsv } from '@/shared/utils/csv'
import { formatMinutes } from '@/shared/utils/duration'
import { cohort } from '../utils/home.mock'
import { studentAttendance } from '../utils/studentAttendance.mock'

/** Students' attendance — source: docs/ui/03-mentor-dashboard/Student attendance.png (mock data). */
export function StudentAttendancePage() {
  const { t } = useTranslation()
  const [requesting, setRequesting] = useState<AttendanceRecord | null>(null)
  const [csvOpen, setCsvOpen] = useState(false)
  const records = studentAttendance

  const stats = useMemo(() => {
    const count = (...statuses: AttendanceRecord['status'][]) =>
      records.filter((record) => statuses.includes(record.status)).length
    const connected = records.filter((record) => record.connectedMin > 0)
    const avg = connected.length
      ? Math.round(connected.reduce((sum, r) => sum + r.connectedMin, 0) / connected.length)
      : 0
    return { present: count('onTime', 'late'), late: count('late'), absent: count('absent'), avg }
  }, [records])

  const csv = useMemo(() => toCsv(records.map(attendanceCsvRow)), [records])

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
        actions={
          <Button
            variant="neutral"
            className="border-line-strong px-4 text-fg-slate"
            onClick={() => setCsvOpen(true)}
          >
            <Download aria-hidden="true" />
            {t('csv.export')}
          </Button>
        }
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
        <AttendanceTable
          label={t('mentor.attendance.title')}
          memberHeader={t('roles.student')}
          records={records}
          action={requestEdit}
          variant="lines"
        />
      </section>

      <CsvPreviewDialog open={csvOpen} onOpenChange={setCsvOpen} csv={csv} />
      {requesting && (
        <AttendanceCorrectionDialog
          status={requesting.status}
          title={t('mentor.attendance.requestDialog.title', { name: requesting.name })}
          description={t('mentor.attendance.requestDialog.description')}
          submitLabel={t('mentor.attendance.requestDialog.send')}
          onClose={() => setRequesting(null)}
          // TODO(api): send the request to the org admins (they approve or reject it).
          onSubmit={() => setRequesting(null)}
        />
      )}
    </div>
  )
}
