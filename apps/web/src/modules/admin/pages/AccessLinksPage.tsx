import { Plus } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import {
  Alert,
  AsyncContent,
  ConfirmDialog,
  PageHeader,
  StatCard,
} from '@/shared/components/molecules'
import { CreateAccessLinkDialog } from '@/shared/components/organisms'
import { AccessLinksTable } from '../components/AccessLinksTable'
import { useAccessLinks } from '../hooks/useAccessLinks'
import type { AccessLink } from '../types/admin.types'

/** Access links — source: docs/ui/02-admin-dashboard/Access Link.png. */
export function AccessLinksPage() {
  const { t } = useTranslation()
  const { links, query, stats, rooms, create, revoke } = useAccessLinks()
  const [creating, setCreating] = useState(false)
  const [revoking, setRevoking] = useState<AccessLink | null>(null)
  /** The new link's address: the server shows it only once. */
  const [createdUrl, setCreatedUrl] = useState<string | null>(null)

  const onRevoke = useCallback((link: AccessLink) => setRevoking(link), [])
  const failed = create.error ?? revoke.error

  const cards = [
    { label: t('admin.accessLinks.stats.active'), value: stats.active },
    { label: t('admin.accessLinks.stats.guests'), value: stats.guestsThisMonth },
    { label: t('admin.accessLinks.stats.revoked'), value: stats.revoked },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.accessLinks.title')}
        subtitle={t('admin.accessLinks.subtitle')}
        actions={
          <Button className="px-4" onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" />
            {t('admin.accessLinks.create')}
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((stat) => (
          <StatCard key={stat.label} size="sm" className="min-h-27" {...stat} />
        ))}
      </div>

      {createdUrl && (
        <Alert tone="success">
          {t('admin.accessLinks.created')}{' '}
          <span className="break-all select-all">{createdUrl}</span>
        </Alert>
      )}
      {failed && <Alert tone="error">{failed.message}</Alert>}

      <AsyncContent
        isPending={query.isPending}
        isError={query.isError}
        onRetry={() => void query.refetch()}
        loadingLabel={t('admin.accessLinks.loading')}
        errorMessage={query.error?.message ?? t('admin.accessLinks.loadFailed')}
      >
        <section className="rounded-24 border border-line-strong bg-surface p-4 sm:p-5">
          <AccessLinksTable links={links} onRevoke={onRevoke} />
        </section>
      </AsyncContent>

      <Alert tone="note">{t('admin.accessLinks.note')}</Alert>

      <CreateAccessLinkDialog
        open={creating}
        onOpenChange={setCreating}
        rooms={rooms}
        onCreate={(values) =>
          create.mutate(values, { onSuccess: ({ meta }) => setCreatedUrl(meta.url) })
        }
      />
      <ConfirmDialog
        open={revoking !== null}
        onOpenChange={(open) => !open && setRevoking(null)}
        tone="danger"
        title={t('admin.accessLinks.revokeDialog.title')}
        description={t('admin.accessLinks.revokeDialog.description', { url: revoking?.url ?? '' })}
        confirmLabel={t('admin.accessLinks.revoke')}
        onConfirm={() => revoking && revoke.mutate(revoking.id)}
      />
    </div>
  )
}
