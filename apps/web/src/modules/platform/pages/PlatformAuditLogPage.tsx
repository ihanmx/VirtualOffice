import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Select } from '@/shared/components/atoms'
import {
  AsyncContent,
  AuditEntryContent,
  EmptyPanel,
  LoadMore,
  PageHeader,
  Timeline,
} from '@/shared/components/molecules'
import { usePlatformAuditLog } from '../hooks/usePlatformAuditLog'
import { humanize } from '../utils/labels'

/** A Select can't have an empty value. */
const ALL = 'all'

/** Platform admin → what was done on the whole platform. Append-only, read-only. */
export function PlatformAuditLogPage() {
  const { t } = useTranslation()
  const [action, setAction] = useState<string | null>(null)
  const log = usePlatformAuditLog(action)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('platform.nav.auditLog')}
        subtitle={t('admin.audit.subtitle')}
        actions={
          <Select
            aria-label={t('platform.audit.filter')}
            className="w-64"
            value={action ?? ALL}
            onValueChange={(value) => setAction(value === ALL ? null : value)}
            options={[
              { value: ALL, label: t('platform.audit.all') },
              ...log.actions.map((value) => ({ value, label: humanize(value) })),
            ]}
          />
        }
      />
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
                label={t('platform.nav.auditLog')}
                items={log.entries.map((entry) => ({
                  id: entry.id,
                  content: <AuditEntryContent entry={entry} />,
                }))}
              />
            </section>
            <LoadMore {...log} />
          </>
        ) : (
          <EmptyPanel>{t('platform.audit.empty')}</EmptyPanel>
        )}
      </AsyncContent>
    </div>
  )
}
