import { useTranslation } from 'react-i18next'
import { OfficeIllustration } from '../HeroSection'
import { PageIntro } from '../PageIntro'

/** Features page intro: badge + title + subtitle slide up, then the large live office. */
export function FeaturesHero() {
  const { t } = useTranslation()

  return (
    <PageIntro
      badge={t('features.hero.badge')}
      title={t('features.hero.title')}
      subtitle={t('features.hero.subtitle')}
    >
      <OfficeIllustration toasts={false} className="mt-12 max-w-260 rounded-24" />
    </PageIntro>
  )
}
