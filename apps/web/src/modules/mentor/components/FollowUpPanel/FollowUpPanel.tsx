import { parseISO } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { buttonVariants } from '@/shared/components/atoms'
import { Panel, PersonCell, StatusBadge, type StatusTone } from '@/shared/components/molecules'
import { cn } from '@/shared/utils/cn'
import type { FollowUp, FollowUpStudent } from '../../types/mentor.types'

const TONES: Record<FollowUp['reason'], StatusTone> = {
  late: 'warning',
  belowMinimum: 'error',
  underReview: 'info',
}

/** "Students needing follow-up": late twice, below the minimum, waiting for a review. */
export function FollowUpPanel({ students }: { students: FollowUpStudent[] }) {
  const { t, i18n } = useTranslation()
  const day = new Intl.DateTimeFormat(i18n.language, { month: 'short', day: 'numeric' })

  const detail = (student: FollowUpStudent) => {
    switch (student.reason) {
      case 'late':
        return t('mentor.home.followUp.lateDetail', {
          minutes: student.lateMin,
          count: student.times,
        })
      case 'belowMinimum':
        return t('mentor.home.followUp.belowMinimumDetail', { percent: student.percent })
      case 'underReview':
        return t('mentor.home.followUp.underReviewDetail', {
          date: day.format(parseISO(student.date)),
        })
    }
  }

  return (
    <Panel
      title={<span className="text-body-1">{t('mentor.home.followUp.title')}</span>}
      action={
        <Link
          to={paths.mentor.studentAttendance}
          className={cn(buttonVariants({ variant: 'link' }), 'text-body-2')}
        >
          {t('mentor.home.viewAll')}
        </Link>
      }
      className="border-line-strong"
    >
      {students.length === 0 ? (
        <p className="py-6 text-center text-body-2 text-fg-slate">
          {t('mentor.home.followUp.none')}
        </p>
      ) : (
        <ul>
          {students.map((student) => (
            <li
              key={student.id}
              className="flex items-center justify-between gap-4 border-b border-line-subtle py-4"
            >
              <PersonCell
                name={student.name}
                tone={student.tone}
                size="md"
                subtitle={<span className="text-body-2">{detail(student)}</span>}
              />
              <StatusBadge tone={TONES[student.reason]}>
                {t(`mentor.home.followUp.${student.reason}`)}
              </StatusBadge>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
