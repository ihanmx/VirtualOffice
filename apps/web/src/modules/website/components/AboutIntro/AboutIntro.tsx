import { useTranslation } from 'react-i18next'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { PageIntro } from '../PageIntro'

interface Stat {
  value: string
  label: string
}

/** About intro: badge, title, subtitle and the stat labels slide up; cards and numbers stay fixed. */
export function AboutIntro() {
  const { t } = useTranslation()
  const stats = useTranslatedList<Stat>('about.stats')

  return (
    <PageIntro
      badge={t('about.hero.badge')}
      title={t('about.hero.title')}
      subtitle={t('about.hero.subtitle')}
    >
      <ul className="mt-10 grid w-full grid-cols-2 gap-3 sm:mt-12 sm:gap-6 lg:grid-cols-4">
        {stats.map((stat) => (
          <li
            key={stat.label}
            className="rounded-16 border border-line-soft bg-surface px-3 py-5 sm:px-6 sm:py-8"
          >
            <p className="text-h4 font-bold text-fg-primary sm:text-h2">{stat.value}</p>
            <p className="hero-rise-4 mt-2 text-body-3 font-semibold text-fg-slate sm:text-body-2">
              {stat.label}
            </p>
          </li>
        ))}
      </ul>
    </PageIntro>
  )
}
