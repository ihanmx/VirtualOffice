import { useTranslation } from 'react-i18next'
import { PlanCards } from '../PlanCards'
import { SectionHeading } from '../SectionHeading'

/** Home → "Priced per seat" — the 3 plan cards with monthly prices. */
export function PricingSection() {
  const { t } = useTranslation()

  return (
    <section className="bg-background py-20 lg:py-24">
      <div className="mx-auto max-w-320 px-6 xl:px-0">
        <SectionHeading title={t('home.pricing.title')} subtitle={t('home.pricing.subtitle')} />
        <div className="mt-10">
          <PlanCards />
        </div>
      </div>
    </section>
  )
}
