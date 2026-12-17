import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { DaySession } from '@/shared/types/schedule'
import { SESSION_STATE_TONES } from '@/shared/utils/sessions'
import { Panel, SessionLabel, StatusBadge } from '../../molecules'

export interface TodaySessionsPanelProps {
  title: string
  sessions: DaySession[]
  /** Top-right link, e.g. "Full schedule". */
  action?: ReactNode
  /** Note under the list. */
  footer?: ReactNode
}

/** Today's sessions, each with its state (Done, Next…). */
export function TodaySessionsPanel({ title, sessions, action, footer }: TodaySessionsPanelProps) {
  const { t } = useTranslation()
  return (
    <Panel
      title={<span className="text-body-1">{title}</span>}
      action={action}
      className="border-line-strong"
    >
      {sessions.length === 0 ? (
        <p className="py-6 text-center text-body-2 text-fg-slate">{t('session.noneToday')}</p>
      ) : (
        <ul>
          {sessions.map((session) => (
            <li
              key={session.id}
              className="flex items-center justify-between gap-4 border-b border-line-subtle py-4"
            >
              <SessionLabel {...session} />
              <StatusBadge tone={SESSION_STATE_TONES[session.state]}>
                {t(`session.state.${session.state}`)}
              </StatusBadge>
            </li>
          ))}
        </ul>
      )}
      {footer}
    </Panel>
  )
}
