import { format } from 'date-fns'
import { Plus } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { officeMock } from '@/mocks/office.mock'
import { Alert, ConfirmDialog, PageHeader, StatCard } from '@/shared/components/molecules'
import { CreateAccessLinkDialog } from '@/shared/components/organisms'
import type { AccessLinkValues } from '@/shared/schema/accessLink.schema'
import { AccessLinksTable } from '../components/AccessLinksTable'
import type { AccessLink, AccessLinkType } from '../types/admin.types'
import { accessLinkStats, accessLinks as linkMock } from '../utils/accessLinks.mock'

/** URL path prefix per link type (mock only; the server issues the real token). */
const PREFIX: Record<AccessLinkType, string> = {
  private: 'w',
  guest: 'g',
  invitation: 'i',
  passwordless: 'p',
}

/** Access links — source: docs/ui/02-admin-dashboard/Access Link.png (mock data). */
export function AccessLinksPage() {
  const { t } = useTranslation()
  const [links, setLinks] = useState(linkMock)
  const [revokedCount, setRevokedCount] = useState(accessLinkStats.revoked)
  const [creating, setCreating] = useState(false)
  const [revoking, setRevoking] = useState<AccessLink | null>(null)

  const onRevoke = useCallback((link: AccessLink) => setRevoking(link), [])
  const activeCount = links.filter((link) => link.status === 'active').length

  // TODO(api): POST the link; the server returns the real URL and token.
  const create = (values: AccessLinkValues) =>
    setLinks((current) => [
      {
        id: crypto.randomUUID(),
        url: `cirvo.app/${PREFIX[values.type]}/${crypto.randomUUID().slice(0, 4)}…`,
        type: values.type,
        destination: values.room,
        expiresAt: format(values.expires, 'yyyy-MM-dd'),
        uses: 0,
        cap: values.type === 'private' ? undefined : values.participantCap,
        status: 'active',
      },
      ...current,
    ])

  // TODO(api): revoke the link (it stops working immediately).
  const revoke = () => {
    if (!revoking) return
    setLinks((current) => current.filter((link) => link.id !== revoking.id))
    setRevokedCount((count) => count + 1)
  }

  const stats = [
    { label: t('admin.accessLinks.stats.active'), value: activeCount },
    { label: t('admin.accessLinks.stats.guests'), value: accessLinkStats.guestsThisMonth },
    { label: t('admin.accessLinks.stats.revoked'), value: revokedCount },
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
        {stats.map((stat) => (
          <StatCard key={stat.label} size="sm" className="min-h-27" {...stat} />
        ))}
      </div>

      <section className="rounded-24 border border-line-strong bg-surface p-4 sm:p-5">
        <AccessLinksTable links={links} onRevoke={onRevoke} />
      </section>

      <Alert tone="note">{t('admin.accessLinks.note')}</Alert>

      <CreateAccessLinkDialog
        open={creating}
        onOpenChange={setCreating}
        rooms={officeMock.rooms}
        onCreate={create}
      />
      <ConfirmDialog
        open={revoking !== null}
        onOpenChange={(open) => !open && setRevoking(null)}
        tone="danger"
        title={t('admin.accessLinks.revokeDialog.title')}
        description={t('admin.accessLinks.revokeDialog.description', { url: revoking?.url ?? '' })}
        confirmLabel={t('admin.accessLinks.revoke')}
        onConfirm={revoke}
      />
    </div>
  )
}
