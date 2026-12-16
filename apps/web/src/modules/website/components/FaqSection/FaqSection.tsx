import { Minus, Plus } from 'lucide-react'
import { Accordion } from 'radix-ui'
import { useTranslation } from 'react-i18next'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { SectionHeading } from '../SectionHeading'

interface Faq {
  question: string
  answer: string
}

/** "Questions teams ask" — Radix Accordion, one open at a time, first open by default. */
export function FaqSection() {
  const { t } = useTranslation()
  const items = useTranslatedList<Faq>('home.faq.items')

  return (
    <section className="bg-surface py-20 lg:py-24">
      <div className="mx-auto max-w-211 px-6">
        <SectionHeading title={t('home.faq.title')} />
        <Accordion.Root
          type="single"
          collapsible
          defaultValue="0"
          className="mt-10 flex flex-col gap-3"
        >
          {items.map((item, index) => (
            <Accordion.Item
              key={item.question}
              value={String(index)}
              className="group rounded-16 bg-background-primary px-6 py-5"
            >
              <Accordion.Header>
                <Accordion.Trigger className="flex w-full cursor-pointer items-center justify-between gap-4 text-start text-body-2 text-fg-default">
                  {item.question}
                  <Plus
                    aria-hidden="true"
                    className="size-4 shrink-0 text-fg-slate group-data-[state=open]:hidden"
                  />
                  <Minus
                    aria-hidden="true"
                    className="hidden size-4 shrink-0 text-fg-slate group-data-[state=open]:block"
                  />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="mt-3 text-body-2 text-fg-slate">
                {item.answer}
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  )
}
