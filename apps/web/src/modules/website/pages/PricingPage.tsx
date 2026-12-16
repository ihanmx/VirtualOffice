import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SegmentedControl } from '@/shared/components/molecules'
import { CompareTable } from '../components/CompareTable'
import { PageIntro } from '../components/PageIntro'
import { PlanCards, type Billing } from '../components/PlanCards'

/** Pricing page — source: docs/ui/01-web/Pricing.png. Only the intro text slides up. */
export function PricingPage() {
  const { t } = useTranslation()
  const [billing, setBilling] = useState<Billing>('monthly')

  return (
    <>
      <PageIntro title={t('pricing.title')} subtitle={t('pricing.subtitle')}>
        <SegmentedControl
          label={t('pricing.billingLabel')}
          value={billing}
          onChange={setBilling}
          selectedStyle="gradient"
          className="mt-10 gap-2 rounded-12 p-4"
          itemClassName="px-4 py-2 font-brand text-h6"
          options={[
            { value: 'monthly', label: t('pricing.monthly') },
            { value: 'yearly', label: t('pricing.yearly') },
          ]}
        />
        <div className="mt-8 w-full">
          <PlanCards billing={billing} />
        </div>
      </PageIntro>
      <CompareTable />
    </>
  )
}
