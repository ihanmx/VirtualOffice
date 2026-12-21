import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { Button } from '@/shared/components/atoms'
import {
  PageHeader,
  PageSkeleton,
  SearchField,
  SegmentedControl,
  StatCard,
} from '@/shared/components/molecules'
import { ExportButton } from '@/shared/components/organisms'
import type { ExportDocument } from '@/shared/utils/export'
import { InviteMembersDialog } from '../components/InviteMembersDialog'
import { StudentDetailCard } from '../components/StudentDetailCard'
import { StudentsTable } from '../components/StudentsTable'
import type { TeamFilter } from '../types/admin.types'
import { useMemberActions, useTeamFilterOptions, useTeamLabel } from '../hooks/useMembers'
import { useStudents } from '../hooks/useStudents'

/** Students — source: docs/ui/02-admin-dashboard/Student.png. Data: members + attendance (4 weeks). */
export function StudentsPage() {
  const { organization } = useSession()
  const { t } = useTranslation()
  const [team, setTeam] = useState<TeamFilter>('all')
  const teamOptions = useTeamFilterOptions()
  const [query, setQuery] = useState('')
  const { students, stats: studentStats, isLoading: studentsLoading } = useStudents()
  const teamLabel = useTeamLabel()
  const { invite } = useMemberActions()
  const [picked, setSelectedId] = useState<string>()
  const selectedId = picked ?? students[0]?.id
  const [inviteOpen, setInviteOpen] = useState(false)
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
  }, [students, team, query])

  const selected = students.find((s) => s.id === selectedId)
  const average = students.length
    ? Math.round(students.reduce((sum, s) => sum + s.attendance, 0) / students.length)
    : 0
  const belowMinimum = students.filter((s) => s.attendance < minimumAttendance).length

  const exportDoc = useMemo<ExportDocument<(typeof students)[number]>>(
    () => ({
      title: t('admin.nav.students'),
      subtitle: team === 'all' ? undefined : teamLabel(team),
      filename: 'students',
      organization: organization?.name,
      timezone: organization?.timezone,
      rows: visible,
      columns: [
        { key: 'student', label: t('admin.students.columns.student'), value: (s) => s.name },
        { key: 'mobile', label: t('export.mobile'), value: (s) => s.phone },
        {
          key: 'cohort',
          label: t('admin.students.columns.cohort'),
          value: (s) => teamLabel(s.team),
        },
        { key: 'mentor', label: t('admin.students.columns.mentor'), value: (s) => s.mentor },
        {
          key: 'attendance_percent',
          label: t('admin.students.columns.attendance'),
          value: (s) => `${s.attendance}%`,
          csv: (s) => s.attendance,
        },
        { key: 'late', label: t('admin.students.columns.late'), value: (s) => s.late },
        {
          key: 'status',
          label: t('attendance.columns.status'),
          value: (s) => t(`admin.students.standing.${s.standing}`),
          csv: (s) => s.standing,
        },
      ],
    }),
    [visible, team, organization, t, teamLabel],
  )

  if (studentsLoading) return <PageSkeleton header layout="table" />

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nav.students')}
        subtitle={t('admin.students.subtitle')}
        actions={
          <>
            <Button size="md" className="px-4" onClick={() => setInviteOpen(true)}>
              {t('admin.students.invite')}
            </Button>
            <ExportButton document={exportDoc} />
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
              options={teamOptions}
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
        onInvite={(request) => invite.mutate(request)}
      />
    </div>
  )
}
