import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button, buttonVariants } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'
import { formatClockRange } from '@/shared/utils/dates'
import type { NextSession } from '../../types/mentor.types'

export interface NextSessionCardProps {
  session: NextSession
  onJoin: () => void
}

/** Dark banner: the mentor's next session today, with Join and View students. */
export function NextSessionCard({ session, onJoin }: NextSessionCardProps) {
  const { t, i18n } = useTranslation()
  return (
    <section className="flex flex-wrap items-center justify-between gap-6 rounded-24 bg-brand-gradient-night-reverse px-6 py-8 text-fg-inverse">
      <div>
        <p className="text-body-2 text-fg-inverse/80">
          {t('mentor.home.nextIn', { count: session.startsInMin })}
        </p>
        <h2 className="mt-2 text-h6 font-bold">
          {t('mentor.home.nextTitle', {
            title: session.title,
            time: formatClockRange(session.start, session.end, i18n.language),
          })}
        </h2>
        <p className="mt-2 text-body-2 text-fg-inverse/80">
          {t('mentor.home.nextDetail', {
            place: session.place,
            count: session.expected,
            grace: session.graceMin,
          })}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="md" className="px-4 text-body-1" onClick={onJoin}>
          {t('mentor.home.join')}
        </Button>
        <Link
          to={paths.mentor.studentAttendance}
          className={cn(buttonVariants({ variant: 'inverse', size: 'md' }), 'px-4 text-body-1')}
        >
          {t('mentor.home.viewStudents')}
        </Link>
      </div>
    </section>
  )
}
