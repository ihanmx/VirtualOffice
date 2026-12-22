import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { PageHeader } from '@/shared/components/molecules'
import { SupportAccessRequests } from '@/shared/components/organisms'
import { RequestAccessDialog } from '../components/RequestAccessDialog'
import { useSupportAccess, useSupportAccessActions } from '../hooks/useSupportAccess'

/** Platform admin → requests to look into a company; the company approves or denies them. */
export function SupportAccessPage() {
  const { t } = useTranslation()
  const [requesting, setRequesting] = useState(false)
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('supportAccess.title')}
        subtitle={t('supportAccess.platformSubtitle')}
        actions={
          <Button size="md" className="px-4" onClick={() => setRequesting(true)}>
            <Plus aria-hidden="true" />
            {t('supportAccess.request.open')}
          </Button>
        }
      />
      <SupportAccessRequests
        view="platform"
        list={useSupportAccess(null)}
        decide={useSupportAccessActions().end}
      />
      {requesting && (
        <RequestAccessDialog organizationId={null} onClose={() => setRequesting(false)} />
      )}
    </div>
  )
}
