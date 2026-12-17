import { parseISO } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { StatusBadge } from '@/shared/components/molecules'
import type { MentorSession, SessionTurnout } from '../../types/mentor.types'
import { SESSION_STATE_TONES } from '../../utils/sessions'
import { SessionLabel } from '../SessionLabel'

export interface SessionRowProps {
  session: MentorSession
  onJoin: (session: MentorSession) => void
  onRecording: (session: MentorSession) => void
  onDetails: (session: MentorSession) => void
}

/** One hosted session: day, title/time/room, turnout, state and the action that fits it. */
export function SessionRow({ session, onJoin, onRecording, onDetails }: SessionRowProps) {
  const { t, i18n } = useTranslation()
  const date = parseISO(session.date)
  // "Sat 28": weekday first in every language (Intl alone gives "28 Sat" in English).
  const day = `${new Intl.DateTimeFormat(i18n.language, { weekday: 'short' }).format(date)} ${new Intl.DateTimeFormat(i18n.language, { day: 'numeric' }).format(date)}`

  const turnout = (value: SessionTurnout) => {
    switch (value.kind) {
      case 'attended':
        return t('mentor.sessions.attended', { count: value.count, total: value.total })
      case 'joined':
        return t('mentor.sessions.joined', { count: value.count })
      case 'expected':
        return t('mentor.sessions.expected', { count: value.count })
    }
  }

  const neutral = 'border-line-strong px-4 text-body-1 text-fg-slate'
  const live = session.state === 'today' || session.state === 'next'

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-16 border border-line-strong px-4 py-8">
      <span className="w-20 shrink-0 text-body-2 text-fg-slate">{day}</span>
      <SessionLabel {...session} />
      <span className="text-body-2 text-fg-slate">{turnout(session.turnout)}</span>
      <div className="ms-auto flex items-center gap-2">
        <StatusBadge tone={SESSION_STATE_TONES[session.state]} className="text-body-3">
          {t(`mentor.sessionState.${session.state}`)}
        </StatusBadge>
        {live ? (
          <Button size="md" className="px-4 text-body-1" onClick={() => onJoin(session)}>
            {t('mentor.sessions.join')}
          </Button>
        ) : session.state === 'done' ? (
          session.hasRecording && (
            <Button
              variant="neutral"
              size="md"
              className={neutral}
              onClick={() => onRecording(session)}
            >
              {t('mentor.sessions.recording')}
            </Button>
          )
        ) : (
          <Button
            variant="neutral"
            size="md"
            className={neutral}
            onClick={() => onDetails(session)}
          >
            {t('mentor.sessions.details')}
          </Button>
        )}
      </div>
    </li>
  )
}
