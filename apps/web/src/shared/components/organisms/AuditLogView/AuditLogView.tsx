import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { AuditEntries } from '@/shared/hooks/useAuditEntries'
import { humanize } from '@/shared/utils/labels'
import { Select } from '../../atoms'
import {
  AsyncContent,
  AuditEntryContent,
  EmptyPanel,
  LoadMore,
  PageHeader,
  Timeline,
} from '../../molecules'

/** A Select can't have an empty value. */
const ALL = 'all'

export interface AuditLogViewProps {
  title: string
  log: AuditEntries
  action: string | undefined
  onActionChange: (action: string | undefined) => void
  /** More filters, under the header. */
  filters?: ReactNode
  /** Some filter is on: an empty list then means "no match". */
  filtered?: boolean
}

/** An audit log page: action filter, entries and "Load more". Append-only, read-only. */
export function AuditLogView({
  title,
  log,
  action,
  onActionChange,
  filters,
  filtered = !!action,
}: AuditLogViewProps) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={title}
        subtitle={t('admin.audit.subtitle')}
        actions={
          <Select
            aria-label={t('admin.audit.filter')}
            className="w-64"
            value={action ?? ALL}
            onValueChange={(value) => onActionChange(value === ALL ? undefined : value)}
            options={[
              { value: ALL, label: t('admin.audit.all') },
              ...log.actions.map((value) => ({ value, label: humanize(value) })),
            ]}
          />
        }
      />
      {filters}
      <AsyncContent
        isPending={log.isPending}
        isError={log.isError}
        onRetry={log.refetch}
        loadingLabel={t('admin.audit.loading')}
        errorMessage={log.error?.message ?? t('admin.audit.loadFailed')}
      >
        {log.entries.length ? (
          <>
            <section className="rounded-24 border border-line-strong bg-surface p-6">
              <Timeline
                label={title}
                items={log.entries.map((entry) => ({
                  id: entry.id,
                  content: <AuditEntryContent entry={entry} />,
                }))}
              />
            </section>
            <LoadMore {...log} />
          </>
        ) : (
          <EmptyPanel>{t(filtered ? 'admin.audit.noMatches' : 'admin.audit.empty')}</EmptyPanel>
        )}
      </AsyncContent>
    </div>
  )
}
