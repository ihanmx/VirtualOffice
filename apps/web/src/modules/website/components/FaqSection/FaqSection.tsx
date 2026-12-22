import { useTranslation } from 'react-i18next'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { FaqList, type Faq } from '../FaqList'
import { SectionHeading } from '../SectionHeading'

/** "Questions teams ask" — first answer open by default. */
export function FaqSection() {
  const { t } = useTranslation()
  const items = useTranslatedList<Faq>('home.faq.items')

  return (
    <section className="bg-surface py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-211 px-6">
        <SectionHeading title={t('home.faq.title')} />
        <FaqList items={items} openFirst className="mt-10" itemClassName="bg-background-primary" />
      </div>
    </section>
  )
}
