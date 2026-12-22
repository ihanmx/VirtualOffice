import { useTranslation } from 'react-i18next'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { SectionHeading } from '../SectionHeading'

interface Step {
  title: string
  body: string
}

/** "From schedule to report" — 4 numbered steps. */
export function StepsSection() {
  const { t } = useTranslation()
  const steps = useTranslatedList<Step>('home.steps.items')

  return (
    <section className="bg-surface py-14 sm:py-20 lg:pt-24 lg:pb-44">
      <div className="web-container">
        <SectionHeading title={t('home.steps.title')} subtitle={t('home.steps.subtitle')} />
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-24 bg-background-primary p-6 sm:min-h-60">
              <span className="text-h2 font-bold text-fg-primary">{index + 1}</span>
              <h3 className="mt-4 text-body-1 font-semibold text-fg-default">{step.title}</h3>
              <p className="mt-3 text-body-3 text-fg-slate">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
