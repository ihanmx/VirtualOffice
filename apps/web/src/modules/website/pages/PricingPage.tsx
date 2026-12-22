import { useState } from 'react'
import { SegmentedControl } from '@/shared/components/molecules'
import { useSiteText } from '../hooks/useSiteText'
import { CompareTable } from '../components/CompareTable'
import { PageIntro } from '../components/PageIntro'
import { PlanCards, type Billing } from '../components/PlanCards'

/** Pricing page — source: docs/ui/01-web/Pricing.png. Only the intro text slides up. */
export function PricingPage() {
  const { t } = useSiteText('pricing')
  const [billing, setBilling] = useState<Billing>('monthly')

  return (
    <>
      <PageIntro title={t('pricing.title')} subtitle={t('pricing.subtitle')}>
        <SegmentedControl
          label={t('pricing.billingLabel')}
          value={billing}
          onChange={setBilling}
          selectedStyle="gradient"
          className="mt-8 gap-1 rounded-12 p-2 max-sm:w-full sm:mt-10 sm:gap-2 sm:p-4"
          itemClassName="px-2 py-2.5 font-brand text-body-3 sm:px-4 sm:py-2 sm:text-h6"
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
