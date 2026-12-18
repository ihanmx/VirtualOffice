import { useSession } from '@/modules/auth'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import {
  CsvPreviewDialog,
  PageHeader,
  SearchField,
  SegmentedControl,
  StatCard,
} from '@/shared/components/molecules'
import { toCsv } from '@/shared/utils/csv'
import { InviteMembersDialog } from '../components/InviteMembersDialog'
import { StudentDetailCard } from '../components/StudentDetailCard'
import { StudentsTable } from '../components/StudentsTable'
import type { TeamFilter } from '../types/admin.types'
import { TEAM_FILTERS } from '../utils/admin.constants'
import { studentStats, students } from '../utils/students.mock'

/** Students — source: docs/ui/02-admin-dashboard/Student.png (mock data). */
export function StudentsPage() {
  const { organization } = useSession()
  const { t } = useTranslation()
  const [team, setTeam] = useState<TeamFilter>('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(students[0]?.id)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [csvOpen, setCsvOpen] = useState(false)
  const { minimumAttendance } = studentStats

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return students.filter(
      (s) =>
        (team === 'all' || s.team === team) &&
        (!q ||
          s.name.toLowerCase().includes(q) ||
          s.phone.replaceAll(' ', '').includes(q.replaceAll(' ', ''))),
    )
  }, [team, query])

  const selected = students.find((s) => s.id === selectedId)
  const average = Math.round(students.reduce((sum, s) => sum + s.attendance, 0) / students.length)
  const belowMinimum = students.filter((s) => s.attendance < minimumAttendance).length

  const csv = useMemo(
    () =>
      toCsv(
        visible.map((s) => ({
          student: s.name,
          mobile: s.phone,
          cohort: t(`admin.teams.${s.team}`),
          mentor: s.mentor,
          attendance_percent: s.attendance,
          late: s.late,
          status: s.standing,
        })),
      ),
    [visible, t],
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nav.students')}
        subtitle={t('admin.students.subtitle')}
        actions={
          <>
            <Button size="md" className="h-10 px-4 text-body-1" onClick={() => setInviteOpen(true)}>
              {t('admin.students.invite')}
            </Button>
            <Button
              variant="neutral"
              size="md"
              className="h-10 border-line-strong px-4 text-body-1 text-fg-slate"
              onClick={() => setCsvOpen(true)}
            >
              {t('admin.students.csv')}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          size="sm"
          tone="night"
          label={t('admin.students.stats.total')}
          value={students.length}
          footnote={`▲ ${t('admin.students.stats.newThisMonth', { count: studentStats.newThisMonth })}`}
        />
        <StatCard
          size="sm"
          label={t('admin.students.stats.average')}
          value={`${average}%`}
          footnote={
            <span className="text-fg-success">
              {t('admin.students.stats.minimum', { value: minimumAttendance })}
            </span>
          }
        />
        <StatCard
          size="sm"
          label={t('admin.students.stats.belowMinimum')}
          value={belowMinimum}
          footnote={<span className="text-fg-error">{t('admin.students.stats.followUp')}</span>}
        />
        <StatCard
          size="sm"
          label={t('admin.students.stats.lateThisWeek')}
          value={studentStats.lateThisWeek}
          footnote={
            <span className={studentStats.lateTrend <= 0 ? 'text-fg-success' : 'text-fg-error'}>
              {studentStats.lateTrend <= 0 ? '▼' : '▲'}{' '}
              {t('admin.students.stats.vsLastWeek', { count: Math.abs(studentStats.lateTrend) })}
            </span>
          }
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section className="min-w-0 rounded-24 border border-line-strong bg-surface p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <SegmentedControl
              label={t('admin.students.columns.cohort')}
              value={team}
              onChange={setTeam}
              className="border border-line-strong"
              itemClassName="flex-none px-4 py-1.5 text-body-3"
              options={TEAM_FILTERS.map((value) => ({
                value,
                label: value === 'all' ? t('admin.members.filters.all') : t(`admin.teams.${value}`),
              }))}
            />
            <SearchField
              aria-label={t('admin.students.search')}
              placeholder={t('admin.students.search')}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full sm:w-55"
            />
          </div>
          <StudentsTable
            students={visible}
            minimumAttendance={minimumAttendance}
            selectedId={selectedId}
            onSelect={(student) => setSelectedId(student.id)}
          />
        </section>

        {selected && <StudentDetailCard student={selected} minimumAttendance={minimumAttendance} />}
      </div>

      <InviteMembersDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        organization={organization?.name ?? ''}
        role="student"
        // TODO(api): send SMS invitations to new students.
        onInvite={() => undefined}
      />
      <CsvPreviewDialog open={csvOpen} onOpenChange={setCsvOpen} csv={csv} />
    </div>
  )
}
