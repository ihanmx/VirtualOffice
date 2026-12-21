import { Check, Copy, Plus } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCopyToClipboard } from 'usehooks-ts'
import { Button } from '@/shared/components/atoms'
import {
  Alert,
  AsyncContent,
  ConfirmDialog,
  PageHeader,
  StatCard,
} from '@/shared/components/molecules'
import { CreateAccessLinkDialog } from '@/shared/components/organisms'
import { ACCESS_LINK_TYPES } from '@/shared/schema/accessLink.schema'
import { AccessLinksTable } from '../components/AccessLinksTable'
import { useAccessLinks } from '../hooks/useAccessLinks'
import { useMemberships } from '../hooks/useMembers'
import type { AccessLink } from '../types/admin.types'

/** Access links — source: docs/ui/02-admin-dashboard/Access Link.png. */
export function AccessLinksPage() {
  const { t } = useTranslation()
  const { links, query, stats, rooms, create, revoke, replace } = useAccessLinks()
  const memberships = useMemberships()
  const members = useMemo(
    () =>
      (memberships.data ?? [])
        .filter((member) => member.status === 'active')
        .map((member) => ({ id: member.id, name: member.user.name })),
    [memberships.data],
  )
  const [creating, setCreating] = useState(false)
  const [revoking, setRevoking] = useState<AccessLink | null>(null)
  /** The new link: the server shows its address only once (never for passwordless links). */
  const [created, setCreated] = useState<{ url: string | null; copied: boolean } | null>(null)
  const [, copy] = useCopyToClipboard()

  /** New link: copy it straight away (browsers may refuse; then the Copy button is there). */
  const onCreated = async ({ url }: { url: string | null }) => {
    setCreated({ url, copied: false })
    if (url) setCreated({ url, copied: await copy(url) })
  }

  const onRevoke = useCallback((link: AccessLink) => setRevoking(link), [])
  const [replacing, setReplacing] = useState<AccessLink | null>(null)
  const onReplace = useCallback((link: AccessLink) => setReplacing(link), [])
  const failed = create.error ?? revoke.error ?? replace.error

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
          <Button size="md" className="px-4" onClick={() => setCreating(true)}>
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

      {created && (
        <Alert tone="success">
          <div className="flex flex-col gap-2">
            {created.url ? (
              <>
                <span>
                  {t(
                    created.copied
                      ? 'admin.accessLinks.createdCopied'
                      : 'admin.accessLinks.created',
                  )}
                </span>
                <span dir="ltr" className="font-medium break-all select-all">
                  {created.url}
                </span>
              </>
            ) : (
              <span>{t('admin.accessLinks.createdNoUrl')}</span>
            )}
            <span className="flex flex-wrap gap-2">
              {created.url && (
                <Button
                  size="md"
                  className="px-4"
                  onClick={() =>
                    void copy(created.url ?? '').then((copied) =>
                      setCreated({ ...created, copied }),
                    )
                  }
                >
                  {created.copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  {t(created.copied ? 'admin.accessLinks.copied' : 'admin.accessLinks.copy')}
                </Button>
              )}
              <Button
                variant="neutral"
                size="md"
                className="border-line-strong px-4"
                onClick={() => setCreated(null)}
              >
                {t('admin.accessLinks.dismiss')}
              </Button>
            </span>
          </div>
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
          <AccessLinksTable links={links} onRevoke={onRevoke} onReplace={onReplace} />
        </section>
      </AsyncContent>

      <Alert tone="note">{t('admin.accessLinks.note')}</Alert>

      <CreateAccessLinkDialog
        open={creating}
        onOpenChange={setCreating}
        rooms={rooms}
        types={ACCESS_LINK_TYPES}
        members={members}
        onCreate={(values) => {
          setCreated(null)
          create.mutate(values, { onSuccess: ({ meta }) => void onCreated(meta) })
        }}
      />
      <ConfirmDialog
        open={replacing !== null}
        onOpenChange={(open) => !open && setReplacing(null)}
        title={t('admin.accessLinks.replaceDialog.title')}
        description={t('admin.accessLinks.replaceDialog.description', {
          room: replacing?.destination ?? '',
        })}
        confirmLabel={t('admin.accessLinks.getNewLink')}
        onConfirm={() => {
          if (!replacing) return
          setCreated(null)
          replace.mutate(replacing.id, { onSuccess: ({ meta }) => void onCreated(meta) })
        }}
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
