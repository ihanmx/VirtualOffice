import { useSiteText } from '../../hooks/useSiteText'
import { FaqList, type Faq } from '../FaqList'
import { SectionHeading } from '../SectionHeading'

/** "Questions teams ask" — first answer open by default. */
export function FaqSection() {
  const { t, list } = useSiteText('home')
  const items = list<Faq>('home.faq.items')

  return (
    <section className="bg-surface py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-211 px-6">
        <SectionHeading title={t('home.faq.title')} />
        <FaqList
          // Other questions (the backend's text, another language): open their first answer.
          key={items[0]?.question}
          items={items}
          openFirst
          className="mt-10"
          itemClassName="bg-background-primary"
        />
      </div>
    </section>
  )
}
