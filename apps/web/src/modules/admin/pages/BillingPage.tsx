import { useTranslation } from 'react-i18next'
import { Alert, AsyncContent, PageHeader, Panel } from '@/shared/components/molecules'
import { CurrentPlanCard } from '../components/CurrentPlanCard'
import { InvoicesTable } from '../components/InvoicesTable'
import { SubscriptionPanel } from '../components/SubscriptionPanel'
import { UsagePanel } from '../components/UsagePanel'
import { useBilling } from '../hooks/useBilling'

/** Plan & billing — source: docs/ui/02-admin-dashboard/Plan & Billing.png. */
export function BillingPage() {
  const { t } = useTranslation()
  const { summary, data, addPayment, download, changePlan, pay, cancel, resume } = useBilling()
  const failed =
    addPayment.error ??
    download.error ??
    changePlan.error ??
    pay.error ??
    cancel.error ??
    resume.error

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nav.billing')}
        subtitle={
          data &&
          (data.plan.trial
            ? t('admin.billing.subtitleTrial', { name: data.plan.name })
            : t('admin.billing.subtitle', { name: data.plan.name }))
        }
      />

      {failed && <Alert tone="error">{failed.message}</Alert>}

      <AsyncContent
        isPending={summary.isPending}
        isError={summary.isError}
        onRetry={() => void summary.refetch()}
        loadingLabel={t('admin.billing.loading')}
        errorMessage={summary.error?.message ?? t('admin.billing.loadFailed')}
      >
        {data && (
          <>
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              <UsagePanel meters={data.usage} />
              <CurrentPlanCard plan={data.plan} onAddPayment={() => addPayment.mutate()} />
            </div>

            {summary.data && (
              <SubscriptionPanel
                billing={summary.data}
                busy={changePlan.isPending || cancel.isPending || resume.isPending}
                onCheckout={(body) => changePlan.mutate(body)}
                onCancel={() => cancel.mutate()}
                onResume={() => resume.mutate()}
              />
            )}

            <Panel
              title={<span className="text-body-1">{t('admin.billing.invoices')}</span>}
              className="border-line-strong"
            >
              <InvoicesTable
                invoices={data.invoices}
                onDownload={(row) => download.mutate(row)}
                onPay={(row) => pay.mutate(row)}
              />
            </Panel>
          </>
        )}
      </AsyncContent>
    </div>
  )
}
