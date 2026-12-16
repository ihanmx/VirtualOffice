import { useTranslation } from 'react-i18next'
import { PageHeader, Timeline } from '@/shared/components/molecules'
import { AuditEntryContent } from '../components/AuditEntryContent'
import { auditLog } from '../utils/auditLog.mock'

/** Audit log — source: docs/ui/02-admin-dashboard/Audit log.png. Append-only, read-only (mock). */
export function AuditLogPage() {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('admin.nav.auditLog')} subtitle={t('admin.audit.subtitle')} />
      <section className="rounded-24 border border-line-strong bg-surface p-6">
        <Timeline
          label={t('admin.nav.auditLog')}
          items={auditLog.map((entry) => ({
            id: entry.id,
            content: <AuditEntryContent entry={entry} />,
          }))}
        />
      </section>
    </div>
  )
}
