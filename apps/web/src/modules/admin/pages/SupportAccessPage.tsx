import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/shared/components/molecules'
import { SupportAccessRequests } from '@/shared/components/organisms'
import { useDecideSupportAccess, useSupportAccess } from '../hooks/useSupportAccess'

/** Organization admin → platform support asking to look into the organization. */
export function SupportAccessPage() {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('supportAccess.title')}
        subtitle={t('supportAccess.organizationSubtitle')}
      />
      <SupportAccessRequests
        view="organization"
        list={useSupportAccess()}
        decide={useDecideSupportAccess()}
      />
    </div>
  )
}
