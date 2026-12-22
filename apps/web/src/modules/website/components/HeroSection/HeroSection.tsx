import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { buttonVariants } from '@/shared/components/atoms'
import { OfficeScene } from '@/shared/components/organisms'
import { LiveToast } from './LiveToast'
import '../../styles/motion.css'

/** Home hero — source: docs/ui/01-web/Home page.png (first section) + motion spec. */
export function HeroSection() {
  const { t } = useTranslation()

  return (
    <section className="bg-web-hero">
      <div className="web-container grid items-center gap-10 py-10 sm:gap-12 sm:py-14 lg:grid-cols-2 lg:gap-10 lg:pt-18 lg:pb-22">
        <div className="max-lg:text-center">
          <h1 className="hero-title max-w-155 text-h3 font-bold text-fg-default max-lg:mx-auto sm:text-title-3 lg:text-title-2">
            {t('home.hero.title')}
          </h1>
          <p className="hero-text mt-5 max-w-137 text-body-1 text-fg-slate max-lg:mx-auto sm:mt-9">
            {t('home.hero.description')}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:mt-6 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
            <Link
              to={paths.auth.registerCompany}
              className={buttonVariants({ className: 'hero-cta-1 px-4' })}
            >
              {t('home.hero.primaryCta')}
            </Link>
            <Link
              to={paths.web.demo}
              className={buttonVariants({
                variant: 'neutral',
                className: 'hero-cta-2 border-line-strong px-4 text-fg-slate',
              })}
            >
              {t('home.hero.secondaryCta')}
            </Link>
          </div>
        </div>

        <OfficeScene alt={t('home.hero.illustrationAlt')} className="hero-card">
          <LiveToast
            tone="success"
            title={t('home.hero.toastJoinTitle')}
            body={t('home.hero.toastJoinBody')}
            className="hero-toast-1 start-[2.7%] top-[3.4%]"
          />
          <LiveToast
            tone="info"
            title={t('home.hero.toastRecordingTitle')}
            body={t('home.hero.toastRecordingBody')}
            className="hero-toast-2 end-[2.7%] bottom-[3.4%]"
          />
        </OfficeScene>
      </div>
    </section>
  )
}
