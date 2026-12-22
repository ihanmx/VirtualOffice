import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { SupportAccessGrant, SupportAccessState } from '@/shared/schema/supportAccess.schema'
import { formatDateTime } from '@/shared/utils/dates'
import { StatusBadge, type StatusTone } from '../../molecules'

const TONES: Record<SupportAccessState, StatusTone> = {
  pending: 'warning',
  running: 'success',
  denied: 'error',
  ended: 'info',
  expired: 'info',
}

/** Keeps a name or date in one piece inside a sentence of the other writing direction. */
const isolate = (text: string) => `\u2068${text}\u2069`

export interface SupportAccessCardProps {
  grant: SupportAccessGrant
  state: SupportAccessState
  /** `platform` names the organization, `organization` names who asks. */
  view: 'platform' | 'organization'
  /** Buttons for what can still be done. */
  actions?: ReactNode
}

/** One support access request: who, why, for how long, and what happened to it. */
export function SupportAccessCard({ grant, state, view, actions }: SupportAccessCardProps) {
  const { t, i18n } = useTranslation()
  const dateTime = (iso: string) => isolate(formatDateTime(iso, i18n.language))
  const requester = grant.requested_by?.name ?? '—'

  const history = [
    grant.created_at &&
      t('supportAccess.requested', { name: isolate(requester), date: dateTime(grant.created_at) }),
    grant.decided_at &&
      t(state === 'denied' ? 'supportAccess.deniedBy' : 'supportAccess.approvedBy', {
        name: isolate(grant.decided_by?.name ?? '—'),
        date: dateTime(grant.decided_at),
      }),
    grant.revoked_at &&
      t('supportAccess.endedBy', {
        name: isolate(grant.revoked_by?.name ?? '—'),
        date: dateTime(grant.revoked_at),
      }),
    state === 'running' &&
      grant.expires_at &&
      t('supportAccess.runsUntil', { date: dateTime(grant.expires_at) }),
  ].filter(Boolean)

  return (
    <article className="flex flex-col gap-4 rounded-24 border border-line-strong bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="min-w-0 text-h6 font-bold break-words text-fg-default">
          {view === 'platform' ? (grant.organization?.name ?? '—') : requester}
        </h3>
        <StatusBadge tone={TONES[state]}>{t(`supportAccess.state.${state}`)}</StatusBadge>
      </div>
      <p className="text-body-2 break-words whitespace-pre-line text-fg-default">{grant.reason}</p>
      <ul className="flex flex-col gap-1 text-body-3 text-fg-slate">
        <li>{t('supportAccess.duration', { count: grant.hours })}</li>
        {history.map((line) => (
          <li key={String(line)}>{line}</li>
        ))}
      </ul>
      {actions && <div className="flex gap-3 max-sm:flex-col sm:justify-end">{actions}</div>}
    </article>
  )
}
