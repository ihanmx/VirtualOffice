import { StatusBadge } from '@/shared/components/molecules'
import { useSiteText } from '../../hooks/useSiteText'
import { FeatureSplit } from '../FeatureSplit'

/** "Lateness you can explain" — static example of the lateness calculation (UI only). */
export function LatenessSection() {
  const { t, list } = useSiteText('home')
  const points = list('home.lateness.points')

  const fields = [
    { label: t('home.lateness.scheduledStart'), value: t('home.lateness.scheduledValue') },
    { label: t('home.lateness.grace'), value: t('home.lateness.graceValue') },
    { label: t('home.lateness.firstJoin'), value: t('home.lateness.firstJoinValue') },
  ]

  return (
    <FeatureSplit
      title={t('home.lateness.title')}
      subtitle={t('home.lateness.subtitle')}
      points={points}
      panel="lavender"
      cardClassName="border-line-strong"
      visual={
        <>
          <dl className="grid grid-cols-3 gap-2.5">
            {fields.map((field) => (
              <div key={field.label} className="flex flex-col justify-between">
                <dt className="text-body-3 text-fg-slate">{field.label}</dt>
                <dd className="mt-2 rounded-8 border border-line-soft bg-background px-2 py-2.5 text-body-3 whitespace-nowrap text-fg-default sm:px-3 sm:text-body-2">
                  {field.value}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-3.5 flex flex-wrap items-end justify-between gap-3 rounded-16 bg-surface-primary p-4">
            <div>
              <span className="block text-h2 leading-none font-bold text-fg-default">
                {t('home.lateness.minutes', { defaultValue: '5' })}
              </span>
              <span className="mt-2 block text-body-3 text-fg-slate">
                {t('home.lateness.countedMinutes')}
              </span>
            </div>
            <div className="flex flex-col items-start gap-3 sm:items-end">
              <StatusBadge tone="warning">{t('home.lateness.late')}</StatusBadge>
              <span className="text-body-3 text-fg-slate">{t('home.lateness.explanation')}</span>
            </div>
          </div>
        </>
      }
    />
  )
}
