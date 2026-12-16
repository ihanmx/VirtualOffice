import { useTranslation } from 'react-i18next'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { PageIntro } from '../PageIntro'

interface Stat {
  value: string
  label: string
}

/** About intro: badge, title, subtitle and the 4 stat cards all slide up on first render. */
export function AboutIntro() {
  const { t } = useTranslation()
  const stats = useTranslatedList<Stat>('about.stats')

  return (
    <PageIntro
      badge={t('about.hero.badge')}
      title={t('about.hero.title')}
      subtitle={t('about.hero.subtitle')}
    >
      <ul className="hero-rise-4 mt-12 grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label} className="rounded-16 border border-line-soft bg-surface px-6 py-8">
            <p className="text-h2 font-bold text-fg-primary">{stat.value}</p>
            <p className="mt-2 text-body-2 font-semibold text-fg-slate">{stat.label}</p>
          </li>
        ))}
      </ul>
    </PageIntro>
  )
}
