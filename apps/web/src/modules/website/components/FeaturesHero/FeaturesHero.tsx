import { useTranslation } from 'react-i18next'
import { OfficeIllustration } from '../HeroSection'
import '../../styles/motion.css'

/** Features page intro: badge + title + subtitle slide up, then the large live office. */
export function FeaturesHero() {
  const { t } = useTranslation()

  return (
    <section className="bg-web-hero">
      <div className="mx-auto flex max-w-320 flex-col items-center px-6 pt-16 pb-22 text-center xl:px-0">
        <span className="hero-rise-1 rounded-full bg-surface-primary px-8.5 py-2.5 text-body-2 font-semibold text-fg-primary">
          {t('features.hero.badge')}
        </span>
        <h1 className="hero-rise-2 mt-4 max-w-240 text-h2 font-bold text-fg-default lg:text-title-2">
          {t('features.hero.title')}
        </h1>
        <p className="hero-rise-3 mt-6 max-w-170 text-body-1 text-fg-slate">
          {t('features.hero.subtitle')}
        </p>
        <OfficeIllustration toasts={false} className="mt-12 max-w-260 rounded-24" />
      </div>
    </section>
  )
}
