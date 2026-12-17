import { useTranslation } from 'react-i18next'
import { PageHeader, Panel } from '@/shared/components/molecules'
import { CurrentPlanCard } from '../components/CurrentPlanCard'
import { InvoicesTable } from '../components/InvoicesTable'
import { UsagePanel } from '../components/UsagePanel'
import { currentPlan, invoices, usage } from '../utils/billing.mock'

/** Plan & billing — source: docs/ui/02-admin-dashboard/Plan & Billing.png (mock data). */
export function BillingPage() {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nav.billing')}
        subtitle={
          currentPlan.trial
            ? t('admin.billing.subtitleTrial', { name: currentPlan.name })
            : t('admin.billing.subtitle', { name: currentPlan.name })
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <UsagePanel meters={usage} />
        <CurrentPlanCard
          plan={currentPlan}
          // TODO(api): open the payment provider's checkout to add a card.
          onAddPayment={() => undefined}
        />
      </div>

      <Panel
        title={<span className="text-body-1">{t('admin.billing.invoices')}</span>}
        className="border-line-strong"
      >
        <InvoicesTable
          invoices={invoices}
          // TODO(api): download the invoice PDF from the billing provider.
          onDownload={() => undefined}
        />
      </Panel>
    </div>
  )
}
