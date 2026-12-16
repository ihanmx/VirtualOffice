import { Download } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Select } from '@/shared/components/atoms'
import { CsvPreviewDialog, DatePicker } from '@/shared/components/molecules'
import { useToday } from '@/shared/hooks/useToday'
import {
  ATTENDANCE_STATUSES,
  attendanceLabelKey,
  type AttendanceStatus,
} from '@/shared/utils/attendance'
import { toCsv } from '@/shared/utils/csv'
import { AdjustAttendanceDialog } from '../components/AdjustAttendanceDialog'
import { AttendanceSummary } from '../components/AttendanceSummary'
import { AttendanceTable } from '../components/AttendanceTable'
import type { AttendanceRecord, MemberRole, TeamFilter } from '../types/admin.types'
import { TEAM_FILTERS } from '../utils/admin.constants'
import { attendanceRecords } from '../utils/attendance.mock'

const ALL = 'all'
const ROLES: MemberRole[] = ['mentor', 'student']

/** Today's attendance — source: docs/ui/02-admin-dashboard/Today’s attendance.png (mock data). */
export function TodayAttendancePage() {
  const { t } = useTranslation()
  const today = useToday()
  const [records, setRecords] = useState(attendanceRecords)
  const [date, setDate] = useState(today)
  const [team, setTeam] = useState<TeamFilter>(ALL)
  const [role, setRole] = useState<MemberRole | typeof ALL>(ALL)
  const [status, setStatus] = useState<AttendanceStatus | typeof ALL>(ALL)
  const [adjusting, setAdjusting] = useState<AttendanceRecord | null>(null)
  const [csvOpen, setCsvOpen] = useState(false)

  const visible = useMemo(
    () =>
      records.filter(
        (record) =>
          (team === ALL || record.team === team) &&
          (role === ALL || record.role === role) &&
          (status === ALL || record.status === status),
      ),
    [records, team, role, status],
  )

  const counts = useMemo(
    () =>
      Object.fromEntries(
        ATTENDANCE_STATUSES.map((s) => [s, records.filter((r) => r.status === s).length]),
      ) as Record<AttendanceStatus, number>,
    [records],
  )

  const csv = useMemo(
    () =>
      toCsv(
        visible.map((record) => ({
          member: record.name,
          team: t(`admin.teams.${record.team}`),
          scheduled_start: record.scheduledStart,
          first_join: record.firstJoin ?? '',
          counted_lateness_min: record.latenessMin,
          connected_min: record.connectedMin,
          disconnects: record.disconnects,
          status: record.status,
        })),
      ),
    [visible, t],
  )

  const onAdjust = useCallback((record: AttendanceRecord) => setAdjusting(record), [])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-h4 font-bold text-fg-default lg:text-h3">
            {t('admin.nav.attendanceToday')}
          </h2>
          <p className="mt-2 text-body-1 text-fg-slate">{t('admin.attendance.subtitle')}</p>
        </div>
        <Button
          variant="neutral"
          className="border-line-strong px-4 text-fg-slate"
          onClick={() => setCsvOpen(true)}
        >
          <Download aria-hidden="true" />
          {t('csv.export')}
        </Button>
      </div>

      <AttendanceSummary counts={counts} />

      <section className="rounded-24 border border-line-strong bg-surface p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap gap-2">
          <div className="w-44">
            <DatePicker
              appearance="field"
              label={t('admin.attendance.date')}
              value={date}
              onChange={setDate}
              maxDate={today}
            />
          </div>
          <Select
            aria-label={t('admin.attendance.columns.team')}
            className="w-auto min-w-30"
            value={team}
            onValueChange={(value) => setTeam(value as TeamFilter)}
            options={TEAM_FILTERS.map((value) => ({ value, label: t(`admin.teams.${value}`) }))}
          />
          <Select
            aria-label={t('admin.attendance.role')}
            className="w-auto min-w-30"
            value={role}
            onValueChange={(value) => setRole(value as MemberRole | typeof ALL)}
            options={[
              { value: ALL, label: t('admin.attendance.allRoles') },
              ...ROLES.map((value) => ({ value, label: t(`admin.roles.${value}`) })),
            ]}
          />
          <Select
            aria-label={t('admin.attendance.columns.status')}
            className="w-auto min-w-30"
            value={status}
            onValueChange={(value) => setStatus(value as AttendanceStatus | typeof ALL)}
            options={[
              { value: ALL, label: t('admin.attendance.allStatuses') },
              ...ATTENDANCE_STATUSES.map((value) => ({
                value,
                label: t(attendanceLabelKey(value)),
              })),
            ]}
          />
        </div>

        <AttendanceTable records={visible} onAdjust={onAdjust} />
      </section>

      <CsvPreviewDialog open={csvOpen} onOpenChange={setCsvOpen} csv={csv} />
      {adjusting && (
        <AdjustAttendanceDialog
          record={adjusting}
          onClose={() => setAdjusting(null)}
          onSave={({ status: next }) => {
            // TODO(api): send the correction + reason (audit log) when the backend exists.
            setRecords((current) =>
              current.map((r) => (r.id === adjusting.id ? { ...r, status: next } : r)),
            )
            setAdjusting(null)
          }}
        />
      )}
    </div>
  )
}
