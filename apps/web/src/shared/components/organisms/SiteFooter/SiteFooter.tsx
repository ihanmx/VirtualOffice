import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Logo } from '../../atoms'

const COLUMNS = [
  {
    title: 'footer.product',
    links: [
      { key: 'footer.virtualOffice', to: paths.web.features },
      { key: 'footer.attendance', to: paths.web.features },
      { key: 'footer.recordings', to: paths.web.features },
      { key: 'footer.pricing', to: paths.web.pricing },
    ],
  },
  {
    title: 'footer.company',
    links: [
      { key: 'footer.about', to: paths.web.about },
      { key: 'footer.careers', to: paths.web.careers },
      { key: 'footer.contact', to: paths.web.contact },
    ],
  },
  {
    title: 'footer.trust',
    links: [
      { key: 'footer.security', to: paths.web.security },
      { key: 'footer.privacy', to: paths.web.privacy },
      { key: 'footer.terms', to: paths.web.terms },
    ],
  },
]

/** Public website footer — source: docs/ui/01-web (bottom of Home page). */
export function SiteFooter() {
  const { t } = useTranslation()

  return (
    <footer className="bg-surface">
      <div className="web-container grid grid-cols-2 gap-x-6 gap-y-8 pt-10 pb-12 sm:gap-10 sm:pb-16 lg:grid-cols-[1fr_auto_auto_auto] lg:gap-x-16 xl:gap-x-32 min-[90rem]:gap-x-64">
        <div className="max-sm:col-span-2">
          <Link to={paths.home} className="ps-2.5">
            <Logo size="sm" />
          </Link>
          <p className="mt-4 max-w-68 text-body-3 text-fg-slate">{t('footer.tagline')}</p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={t(column.title)}>
            <h2 className="text-body-1 text-fg-default">{t(column.title)}</h2>
            <ul className="mt-2 flex flex-col gap-1 sm:gap-2">
              {column.links.map((link) => (
                <li key={link.key}>
                  <Link
                    to={link.to}
                    className="text-body-3 text-fg-slate hover:text-fg-default max-sm:inline-block max-sm:py-1.5"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  )
}
