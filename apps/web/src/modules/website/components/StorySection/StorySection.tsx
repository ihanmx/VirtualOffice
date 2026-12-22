import { useTranslation } from 'react-i18next'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { OfficeScene } from '@/shared/components/organisms'

/** About → "Our story": text + the live office illustration (slides up on first render). */
export function StorySection() {
  const { t } = useTranslation()
  const paragraphs = useTranslatedList('about.story.paragraphs')

  return (
    <section className="bg-surface py-14 sm:py-20 lg:py-24">
      <div className="web-container grid items-center gap-12 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 className="text-h5 font-bold text-fg-default sm:text-h4">{t('about.story.title')}</h2>
          {paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-4 max-w-148 text-body-1 text-fg-slate">
              {paragraph}
            </p>
          ))}
        </div>
        <OfficeScene alt={t('home.hero.illustrationAlt')} className="hero-rise-5" />
      </div>
    </section>
  )
}
