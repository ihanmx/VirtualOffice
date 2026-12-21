import { useTranslation } from 'react-i18next'
import { AsyncContent, PageHeader, Timeline } from '@/shared/components/molecules'
import { AuditEntryContent } from '../components/AuditEntryContent'
import { useAuditLog } from '../hooks/useAuditLog'

/** Audit log — source: docs/ui/02-admin-dashboard/Audit log.png. Append-only, read-only. */
export function AuditLogPage() {
  const { t } = useTranslation()
  const log = useAuditLog()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('admin.nav.auditLog')} subtitle={t('admin.audit.subtitle')} />
      <AsyncContent
        isPending={log.isPending}
        isError={log.isError}
        onRetry={() => void log.refetch()}
        loadingLabel={t('admin.audit.loading')}
        errorMessage={log.error?.message ?? t('admin.audit.loadFailed')}
      >
        <section className="rounded-24 border border-line-strong bg-surface p-6">
          <Timeline
            label={t('admin.nav.auditLog')}
            items={(log.data ?? []).map((entry) => ({
              id: entry.id,
              content: <AuditEntryContent entry={entry} />,
            }))}
          />
        </section>
      </AsyncContent>
    </div>
  )
}
