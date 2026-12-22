import { isToday, isYesterday } from 'date-fns'
import { useTranslation } from 'react-i18next'
import type { AuditEntry } from '@/shared/types/audit'

/** Sentence, time, reason and before → after chips of one audit entry. */
export function AuditEntryContent({ entry }: { entry: AuditEntry }) {
  const { t, i18n } = useTranslation()
  const { change } = entry
  const label = (value: string) =>
    change?.labelPrefix ? t(`${change.labelPrefix}.${value}`) : value

  const when = isToday(entry.at)
    ? new Intl.DateTimeFormat(i18n.language, { timeStyle: 'short' }).format(entry.at)
    : isYesterday(entry.at)
      ? t('admin.audit.yesterday')
      : new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(entry.at)

  return (
    <article>
      <h3 className="text-body-2 text-fg-default">
        {t(`admin.audit.actions.${entry.action.replaceAll('.', '_')}`, {
          ...entry.params,
          defaultValue: t('admin.audit.generic', {
            ...entry.params,
            action: entry.action.replaceAll(/[._]/g, ' '),
          }),
        })}
      </h3>
      <p className="mt-1 text-body-3 text-fg-slate">
        <time dateTime={entry.at.toISOString()}>{when}</time>
        {entry.organization && <> · {entry.organization}</>}
      </p>
      {entry.reason && (
        <p className="mt-1 text-body-3 text-fg-slate">
          {t('admin.audit.reason', { reason: entry.reason })}
        </p>
      )}
      {change && (
        <p className="mt-2 flex flex-wrap gap-2 text-body-3">
          <span className="sr-only">{t('admin.audit.changedFrom')}</span>
          <del className="rounded-4 bg-error-subtle px-1.5 py-0.5 text-fg-error">
            {label(change.from)}
          </del>
          <span className="sr-only">{t('admin.audit.changedTo')}</span>
          <ins className="rounded-4 bg-success-subtle px-1.5 py-0.5 text-fg-success no-underline">
            {label(change.to)}
          </ins>
        </p>
      )}
    </article>
  )
}
