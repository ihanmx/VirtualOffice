import { Minus, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { SectionHeading } from '../SectionHeading'

interface Faq {
  question: string
  answer: string
}

/** "Questions teams ask" — native <details> accordion, one open at a time, first open by default. */
export function FaqSection() {
  const { t } = useTranslation()
  const items = useTranslatedList<Faq>('home.faq.items')

  return (
    <section className="bg-surface py-20 lg:py-24">
      <div className="mx-auto max-w-211 px-6">
        <SectionHeading title={t('home.faq.title')} />
        <div className="mt-10 flex flex-col gap-3">
          {items.map((item, index) => (
            <details
              key={item.question}
              name="home-faq"
              open={index === 0}
              className="group rounded-16 bg-background-primary px-6 py-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-body-2 text-fg-default [&::-webkit-details-marker]:hidden">
                {item.question}
                <Plus
                  aria-hidden="true"
                  className="size-4 shrink-0 text-fg-slate group-open:hidden"
                />
                <Minus
                  aria-hidden="true"
                  className="hidden size-4 shrink-0 text-fg-slate group-open:block"
                />
              </summary>
              <p className="mt-3 text-body-2 text-fg-slate">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
