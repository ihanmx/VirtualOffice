import { ChartLine, Check, Clock, Link2, ShieldCheck, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { SectionHeading } from '../SectionHeading'

interface Detail {
  label: string
  sheet: string
  cirvo: string
}

/** Icons in the same order as the locale items. */
const ICONS = [Link2, Clock, ShieldCheck, ChartLine]

/** Features → "The details that make a difference": usual sheet vs Cirvo. */
export function DetailsSection() {
  const { t } = useTranslation()
  const items = useTranslatedList<Detail>('features.details.items')

  return (
    <section className="bg-background py-14 sm:py-20 lg:py-24">
      <div className="web-container">
        <SectionHeading
          title={t('features.details.title')}
          subtitle={t('features.details.subtitle')}
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="rounded-24 bg-surface p-5 pb-8 sm:p-6 sm:pb-10">
            <h3 className="text-center text-body-1 font-semibold text-fg-default">
              {t('features.details.sheetTitle')}
            </h3>
            <ul className="mt-8 flex flex-col gap-8 sm:mt-10 sm:gap-12">
              {items.map((item, index) => {
                const Icon = ICONS[index] ?? Link2
                return (
                  <li
                    key={item.label}
                    className="grid items-center gap-3 sm:grid-cols-[13rem_1fr] lg:grid-cols-1 xl:grid-cols-[13rem_1fr]"
                  >
                    <span className="flex items-center gap-2 text-body-2 font-semibold text-fg-default">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-8 bg-background-primary text-info">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      {item.label}
                    </span>
                    <span className="flex items-center gap-3 text-body-2 text-fg-slate">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-error-subtle text-fg-error">
                        <X aria-hidden="true" className="size-5" />
                      </span>
                      {item.sheet}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="rounded-24 bg-brand-night p-5 pb-8 sm:p-6 sm:pb-10">
            <h3 className="text-center text-body-1 font-semibold text-fg-inverse">
              {t('features.details.cirvoTitle')}
            </h3>
            <ul className="mt-8 flex flex-col gap-8 sm:mt-10 sm:gap-12">
              {items.map((item) => (
                <li
                  key={item.label}
                  className="flex min-h-10 items-center gap-4 text-body-2 text-fg-inverse"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white">
                    <Check aria-hidden="true" className="size-5" />
                  </span>
                  {item.cirvo}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
