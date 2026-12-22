import { useSiteText } from '../../hooks/useSiteText'
import { PlanCards } from '../PlanCards'
import { SectionHeading } from '../SectionHeading'

/** Home → "Priced per seat" — the 3 plan cards with monthly prices. */
export function PricingSection() {
  const { t } = useSiteText('home')

  return (
    <section className="bg-background py-14 sm:py-20 lg:py-24">
      <div className="web-container">
        <SectionHeading title={t('home.pricing.title')} subtitle={t('home.pricing.subtitle')} />
        <div className="mt-10">
          <PlanCards />
        </div>
      </div>
    </section>
  )
}
