import { useTranslation } from 'react-i18next'
import { Panel, StatusBadge } from '@/shared/components/molecules'
import type { MentorSession } from '../../types/mentor.types'
import { SESSION_STATE_TONES } from '../../utils/sessions'
import { SessionLabel } from '../SessionLabel'

/** "Today's sessions": each session with its state (Done, Next…). */
export function TodaySessionsPanel({ sessions }: { sessions: MentorSession[] }) {
  const { t } = useTranslation()
  return (
    <Panel
      title={<span className="text-body-1">{t('mentor.home.todaySessions')}</span>}
      className="border-line-strong"
    >
      {sessions.length === 0 ? (
        <p className="py-6 text-center text-body-2 text-fg-slate">{t('mentor.home.noSessions')}</p>
      ) : (
        <ul>
          {sessions.map((session) => (
            <li
              key={session.id}
              className="flex items-center justify-between gap-4 border-b border-line-subtle py-4"
            >
              <SessionLabel {...session} />
              <StatusBadge tone={SESSION_STATE_TONES[session.state]}>
                {t(`mentor.sessionState.${session.state}`)}
              </StatusBadge>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
