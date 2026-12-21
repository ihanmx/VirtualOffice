import { isToday, parseISO } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Avatar, buttonVariants } from '@/shared/components/atoms'
import { AttendanceHeatmap, StatusBadge } from '@/shared/components/molecules'
import { SCORE_TEXT, scoreTone } from '@/shared/utils/attendance'
import { cn } from '@/shared/utils/cn'
import type { Student } from '../../types/admin.types'
import { STANDING_TONES } from '../../utils/admin.constants'

export interface StudentDetailCardProps {
  student: Student
  minimumAttendance: number
  className?: string
}

/** Selected student: profile, key numbers and the last 4 weeks of attendance. */
export function StudentDetailCard({
  student,
  minimumAttendance,
  className,
}: StudentDetailCardProps) {
  const { t, i18n } = useTranslation()
  const date = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' })
  const time = new Intl.DateTimeFormat(i18n.language, { timeStyle: 'short' })
  const lastSeen = student.lastSeenAt ? parseISO(student.lastSeenAt) : null

  const details = [
    { label: t('admin.students.columns.mentor'), value: student.mentor },
    { label: t('admin.members.columns.mobile'), value: <span dir="ltr">{student.phone}</span> },
    {
      label: t('admin.students.joined'),
      value: student.joinedAt ? date.format(parseISO(student.joinedAt)) : '—',
    },
    {
      label: t('admin.students.lastSeen'),
      value: !lastSeen
        ? '—'
        : isToday(lastSeen)
          ? t('admin.students.todayAt', { time: time.format(lastSeen) })
          : date.format(lastSeen),
    },
  ]

  const metrics = [
    {
      label: t('admin.students.columns.attendance'),
      value: `${student.attendance}%`,
      className: SCORE_TEXT[scoreTone(student.attendance, minimumAttendance)],
    },
    { label: t('admin.students.connected'), value: `${student.connectedHours}h` },
    { label: t('admin.students.columns.late'), value: student.late, className: 'text-fg-warning' },
  ]

  return (
    <aside
      aria-label={student.name}
      className={cn('rounded-24 border border-line-strong bg-surface p-5', className)}
    >
      <div className="flex items-center gap-4">
        <Avatar name={student.name} tone={student.tone} className="size-14 text-h6" />
        <div className="min-w-0">
          <h3 className="text-h5 font-bold text-fg-default">{student.name}</h3>
          <p className="text-body-3 text-fg-slate">
            {t('admin.students.cohortOf', { team: student.team || t('admin.teams.none') })}
          </p>
          <StatusBadge tone={STANDING_TONES[student.standing]} className="mt-1">
            {t(`admin.students.standing.${student.standing}`)}
          </StatusBadge>
        </div>
      </div>

      <dl className="mt-6 flex flex-col gap-3">
        {details.map((item) => (
          <div key={item.label} className="flex justify-between gap-4">
            <dt className="text-body-3 text-fg-slate">{item.label}</dt>
            <dd className="text-body-2 text-fg-default">{item.value}</dd>
          </div>
        ))}
      </dl>

      <dl className="mt-8 grid grid-cols-3 text-center">
        {metrics.map((metric) => (
          <div key={metric.label} className="flex flex-col-reverse gap-1">
            <dt className="text-body-3 text-fg-slate">{metric.label}</dt>
            <dd className={cn('text-h5 font-bold text-fg-default', metric.className)}>
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>

      <h4 className="mt-8 mb-3 text-body-2 font-semibold text-fg-default">
        {t('admin.students.lastWeeks')}
      </h4>
      <AttendanceHeatmap days={student.recent} />

      <div className="mt-6 flex flex-col gap-3">
        <Link
          to={paths.admin.reports}
          className={cn(buttonVariants({ size: 'md' }), 'text-body-1')}
        >
          {t('admin.students.openReport')}
        </Link>
        <Link
          to={paths.admin.messages}
          className={cn(
            buttonVariants({ variant: 'neutral', size: 'md' }),
            'border-line-strong text-body-1 text-fg-slate',
          )}
        >
          {t('admin.students.sendMessage')}
        </Link>
      </div>
    </aside>
  )
}
