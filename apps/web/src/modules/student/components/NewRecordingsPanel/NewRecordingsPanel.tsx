import { parseISO } from 'date-fns'
import { Video } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { buttonVariants } from '@/shared/components/atoms'
import { Panel } from '@/shared/components/molecules'
import type { Recording } from '@/shared/types/recordings'
import { cn } from '@/shared/utils/cn'
import { formatMinutes } from '@/shared/utils/duration'

/** "New recordings": the latest uploaded recordings, each opening in Drive. */
export function NewRecordingsPanel({ recordings }: { recordings: Recording[] }) {
  const { t, i18n } = useTranslation()
  const day = new Intl.DateTimeFormat(i18n.language, { month: 'short', day: 'numeric' })

  return (
    <Panel
      title={<span className="text-body-1">{t('student.home.newRecordings')}</span>}
      action={
        <Link
          to={paths.student.recordings}
          className={cn(buttonVariants({ variant: 'link' }), 'text-body-2')}
        >
          {t('student.home.allRecordings')}
        </Link>
      }
      className="border-line-strong"
    >
      {recordings.length === 0 ? (
        <p className="py-6 text-center text-body-2 text-fg-slate">
          {t('student.home.noRecordings')}
        </p>
      ) : (
        <ul>
          {recordings.map((recording) => (
            <li
              key={recording.id}
              className="flex items-center gap-3 border-b border-line-subtle py-4"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-8 bg-background text-brand-to">
                <Video aria-hidden="true" className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-body-2 text-fg-default">
                  {t('student.home.recordingTitle', {
                    title: recording.title,
                    date: day.format(parseISO(recording.date)),
                  })}
                </p>
                <p className="text-body-2 text-fg-slate">{formatMinutes(recording.durationMin)}</p>
              </div>
              {recording.driveUrl && (
                <a
                  href={recording.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: 'neutral', size: 'md' }),
                    'border-line-strong px-4 text-body-1 text-fg-slate',
                  )}
                >
                  {t('student.home.watch')}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
