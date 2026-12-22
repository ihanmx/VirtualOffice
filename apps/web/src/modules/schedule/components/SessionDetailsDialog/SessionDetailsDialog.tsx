import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import {
  Detail,
  DetailsDialog,
  DriveLink,
  StatusBadge,
  type StatusTone,
} from '@/shared/components/molecules'
import { UploadStatus } from '@/shared/components/organisms'
import { useNow } from '@/shared/hooks/useNow'
import { formatDateTimeRange } from '@/shared/utils/dates'
import { formatMinutes } from '@/shared/utils/duration'
import type { ScheduledSessionDto } from '../../api/sessions.api'
import { useSessionDetails } from '../../hooks/useSessionDetails'

type SessionStatus = ScheduledSessionDto['state'] | 'ended'

const TONES: Record<SessionStatus, StatusTone> = {
  scheduled: 'info',
  ended: 'success',
  excused: 'info',
  cancelled: 'error',
}

export interface SessionDetailsDialogProps {
  sessionId: string
  /** The session's name, known before the details load. */
  title: string
  onClose: () => void
}

/** One session: when, where, its status and the recordings made in its room. */
export function SessionDetailsDialog({ sessionId, title, onClose }: SessionDetailsDialogProps) {
  const { t, i18n } = useTranslation()
  const { organization } = useSession()
  const now = useNow().getTime()
  const { data: session, isPending, isError, refetch } = useSessionDetails(sessionId)
  const timeZone = session?.timezone ?? organization?.timezone ?? 'UTC'
  const status: SessionStatus | undefined =
    session?.state === 'scheduled' && Date.parse(session.ends_at) < now ? 'ended' : session?.state

  return (
    <DetailsDialog
      title={title || t('session.details.title')}
      timeZone={timeZone}
      onClose={onClose}
      isPending={isPending}
      isError={isError}
      onRetry={() => void refetch()}
      loadingLabel={t('session.details.loading')}
      errorMessage={t('session.details.loadFailed')}
    >
      {session && status && (
        <div className="flex flex-col gap-6">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label={t('session.details.time')}>
              {formatDateTimeRange(session.starts_at, session.ends_at, i18n.language, timeZone)}
            </Detail>
            <Detail label={t('session.details.room')}>
              {session.room?.name ?? t('session.details.noRoom')}
            </Detail>
            <Detail label={t('session.details.status')}>
              <StatusBadge tone={TONES[status]}>
                {t(`session.details.states.${status}`)}
              </StatusBadge>
            </Detail>
          </dl>

          <section aria-labelledby="session-recordings">
            <h3 id="session-recordings" className="text-body-1 font-semibold text-fg-default">
              {t('recordings.title')}
            </h3>
            {session.recordings.length === 0 ? (
              <p className="mt-2 text-body-2 text-fg-slate">{t('session.details.noRecordings')}</p>
            ) : (
              <ul>
                {session.recordings.map((recording) => (
                  <li
                    key={recording.id}
                    className="flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle py-4 last:border-b-0"
                  >
                    <div className="min-w-0">
                      <p className="text-body-2 break-words text-fg-default">{recording.host}</p>
                      <p className="text-body-3 text-fg-slate">
                        {formatMinutes(recording.durationMin)}
                      </p>
                    </div>
                    <UploadStatus upload={recording.upload} />
                    {recording.upload.state === 'uploaded' && recording.driveUrl && (
                      <DriveLink href={recording.driveUrl}>{t('recordings.openInDrive')}</DriveLink>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </DetailsDialog>
  )
}
