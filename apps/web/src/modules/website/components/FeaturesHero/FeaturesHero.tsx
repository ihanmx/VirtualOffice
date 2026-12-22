import { OfficeScene } from '@/shared/components/organisms'
import { useSiteText } from '../../hooks/useSiteText'
import { PageIntro } from '../PageIntro'

/** Features page intro: badge + title + subtitle slide up, then the large live office. */
export function FeaturesHero() {
  const { t } = useSiteText('features')

  return (
    <PageIntro
      badge={t('features.hero.badge')}
      title={t('features.hero.title')}
      subtitle={t('features.hero.subtitle')}
    >
      <OfficeScene
        alt={t('home.hero.illustrationAlt')}
        className="hero-card mt-12 max-w-260 rounded-24"
      />
    </PageIntro>
  )
}
