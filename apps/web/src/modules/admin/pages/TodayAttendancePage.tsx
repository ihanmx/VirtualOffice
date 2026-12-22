import { format } from 'date-fns'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AttendanceRecordDialog,
  useAttendanceList,
  useCorrectAttendance,
  useDismissRequest,
} from '@/modules/attendance'
import { useSession } from '@/modules/auth'
import { Select } from '@/shared/components/atoms'
import {
  Alert,
  AsyncContent,
  DatePicker,
  PageHeader,
  ReasonDialog,
} from '@/shared/components/molecules'
import {
  AttendanceCorrectionDialog,
  AttendanceTable,
  ExportButton,
} from '@/shared/components/organisms'
import { useToday } from '@/shared/hooks/useToday'
import {
  ATTENDANCE_STATUSES,
  attendanceExportColumns,
  attendanceLabelKey,
  type AttendanceStatus,
} from '@/shared/utils/attendance'
import type { ExportDocument } from '@/shared/utils/export'
import { formatLongDate } from '@/shared/utils/greeting'
import { AttendanceSummary } from '../components/AttendanceSummary'
import { ReviewQueue } from '../components/ReviewQueue'
import type {
  AttendanceRecord,
  MemberRole,
  ReviewItem,
  TeamFilter,
  TeamKey,
} from '../types/admin.types'
import { useTeamFilterOptions, useTeamLabel, useTeamOf } from '../hooks/useMembers'
import { ROLES } from '../utils/admin.constants'

const ALL = 'all'
const NO_RECORDS: AttendanceRecord[] = []

/**
 * Today's attendance — source: docs/ui/02-admin-dashboard/Today’s attendance.png.
 * Rows come from the API (GET /attendance); statuses are computed by the server (SRS §5).
 */
export function TodayAttendancePage() {
  const { t, i18n } = useTranslation()
  const { organization } = useSession()
  const today = useToday()
  const [date, setDate] = useState(today)
  const [team, setTeam] = useState<TeamFilter>(ALL)
  const teamOptions = useTeamFilterOptions()
  const [role, setRole] = useState<MemberRole | typeof ALL>(ALL)
  const [status, setStatus] = useState<AttendanceStatus | typeof ALL>(ALL)
  const [adjusting, setAdjusting] = useState<AttendanceRecord | null>(null)
  const [opened, setOpened] = useState<AttendanceRecord | null>(null)
  const day = format(date, 'yyyy-MM-dd')
  const filters = useMemo(() => ({ from: day, to: day }), [day])
  const list = useAttendanceList<TeamKey>(filters, useTeamOf())
  const [noRecord, setNoRecord] = useState(false)
  const nameOfTeam = useTeamLabel()
  const records = list.data ?? NO_RECORDS
  const correction = useCorrectAttendance()
  const dismissal = useDismissRequest()
  const [correcting, setCorrecting] = useState<ReviewItem | null>(null)
  const [dismissing, setDismissing] = useState<ReviewItem | null>(null)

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
        ATTENDANCE_STATUSES.map((s) => [
          s,
          // Not joined yet is not Absent until the session is over (SRS §5.3).
          records.filter((r) => r.status === s && !(s === 'absent' && r.final === false)).length,
        ]),
      ) as Record<AttendanceStatus, number>,
    [records],
  )

  const exportDoc = useMemo<ExportDocument<AttendanceRecord>>(
    () => ({
      title: t('admin.nav.attendanceToday'),
      subtitle: formatLongDate(date, i18n.language),
      filename: 'attendance',
      organization: organization?.name,
      timezone: organization?.timezone,
      rows: visible,
      columns: [
        ...attendanceExportColumns(t),
        {
          key: 'team',
          label: t('attendance.columns.team'),
          value: (r) => nameOfTeam(r.team),
        },
        {
          key: 'disconnects',
          label: t('attendance.columns.disconnects'),
          value: (r) => r.disconnects,
        },
      ],
    }),
    [visible, date, organization, t, i18n.language, nameOfTeam],
  )

  const teamLabel = useCallback((record: AttendanceRecord) => nameOfTeam(record.team), [nameOfTeam])
  const adjust = useMemo(
    () => ({
      label: t('admin.attendance.adjust'),
      // No attendance record yet (e.g. not joined): there is nothing to correct.
      onClick: (record: AttendanceRecord) =>
        record.attendanceId ? setAdjusting(record) : setNoRecord(true),
    }),
    [t],
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nav.attendanceToday')}
        subtitle={t('admin.attendance.subtitle')}
        actions={<ExportButton document={exportDoc} />}
      />

      <AttendanceSummary counts={counts} />

      <ReviewQueue
        onCorrect={setCorrecting}
        onDismiss={(item) => {
          dismissal.reset()
          setDismissing(item)
        }}
        pendingId={correction.isPending ? correction.variables.id : undefined}
      />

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
            aria-label={t('attendance.columns.team')}
            className="w-auto min-w-30"
            value={team}
            onValueChange={(value) => setTeam(value as TeamFilter)}
            options={teamOptions}
          />
          <Select
            aria-label={t('admin.attendance.role')}
            className="w-auto min-w-30"
            value={role}
            onValueChange={(value) => setRole(value as MemberRole | typeof ALL)}
            options={[
              { value: ALL, label: t('admin.attendance.allRoles') },
              ...ROLES.map((value) => ({ value, label: t(`roles.${value}`) })),
            ]}
          />
          <Select
            aria-label={t('attendance.columns.status')}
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

        {noRecord && (
          <Alert tone="warning" className="mb-4">
            {t('admin.attendance.noRecord')}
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
            label={t('admin.nav.attendanceToday')}
            records={visible}
            teamLabel={teamLabel}
            detailed
            action={adjust}
            onDetails={setOpened}
          />
        </AsyncContent>
      </section>

      {opened?.attendanceId && (
        <AttendanceRecordDialog
          attendanceId={opened.attendanceId}
          title={opened.name}
          onClose={() => setOpened(null)}
        />
      )}
      {correcting && (
        <AttendanceCorrectionDialog
          status={correcting.status}
          title={t('admin.attendance.adjustDialog.title', { name: correcting.name })}
          description={t('admin.attendance.adjustDialog.description')}
          submitLabel={t('common.save')}
          onClose={() => setCorrecting(null)}
          onSubmit={({ status: next, reason }) => {
            setCorrecting(null)
            // Correcting the record also closes its request (backend).
            correction.mutate({ id: correcting.attendanceId, status: next, reason })
          }}
        />
      )}
      {dismissing && (
        <ReasonDialog
          id="dismiss-reason"
          title={t('admin.attendance.dismissDialog.title', { name: dismissing.name })}
          description={t('admin.attendance.dismissDialog.description')}
          confirmLabel={t('admin.attendance.dismiss')}
          reasonLabel={t('admin.attendance.dismissDialog.reason')}
          pending={dismissal.isPending}
          error={dismissal.error?.message}
          onClose={() => setDismissing(null)}
          onConfirm={(reason) =>
            dismissal.mutate(
              { id: dismissing.id, reason },
              { onSuccess: () => setDismissing(null) },
            )
          }
        />
      )}

      {adjusting && (
        <AttendanceCorrectionDialog
          status={adjusting.status}
          title={t('admin.attendance.adjustDialog.title', { name: adjusting.name })}
          description={t('admin.attendance.adjustDialog.description')}
          submitLabel={t('common.save')}
          onClose={() => setAdjusting(null)}
          onSubmit={({ status: next, reason }) => {
            setAdjusting(null)
            correction.mutate({ id: adjusting.attendanceId ?? adjusting.id, status: next, reason })
          }}
        />
      )}
    </div>
  )
}
