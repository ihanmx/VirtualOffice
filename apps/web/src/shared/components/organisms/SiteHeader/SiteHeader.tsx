import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router'
import { paths } from '@/app/router/paths'
import { cn } from '@/shared/utils/cn'
import { buttonVariants, IconButton, Logo } from '../../atoms'
import { LanguageToggle, Sheet, ThemeToggle } from '../../molecules'

const NAV_ITEMS = [
  { to: paths.home, key: 'nav.home' },
  { to: paths.web.features, key: 'nav.features' },
  { to: paths.web.about, key: 'nav.about' },
  { to: paths.web.pricing, key: 'nav.pricing' },
  { to: paths.web.security, key: 'nav.security' },
  { to: paths.web.help, key: 'nav.help' },
] as const

/** Public website navbar — source: docs/ui/01-web (top bar). Collapses into a menu below lg. */
export function SiteHeader() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'text-body-1 transition-colors',
      isActive ? 'text-fg-accent' : 'text-fg-slate hover:text-fg-default',
    )

  const actions = (
    <>
      <LanguageToggle />
      <ThemeToggle />
      <Link
        to={paths.auth.signIn}
        className={buttonVariants({ variant: 'neutral', className: 'border-line-strong px-4' })}
      >
        {t('nav.signIn')}
      </Link>
      <Link to={paths.auth.registerCompany} className={buttonVariants({ className: 'px-4' })}>
        {t('nav.startFree')}
      </Link>
    </>
  )

  return (
    <header className="relative z-20 bg-surface">
      <div className="web-container flex h-21 items-center justify-between gap-6">
        <Link to={paths.home} className="ps-2.5">
          <Logo size="sm" />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end className={navLinkClass}>
              {t(item.key)}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">{actions}</div>

        <IconButton
          className="lg:hidden"
          aria-label={t('common.openMenu')}
          onClick={() => setOpen(true)}
        >
          <Menu aria-hidden="true" />
        </IconButton>
      </div>

      <Sheet open={open} onOpenChange={setOpen} title={t('common.openMenu')} side="top">
        <div className="flex flex-col gap-6 px-6 pt-6 pb-8">
          <div className="flex items-center justify-between">
            <Logo size="sm" />
            <IconButton aria-label={t('common.closeMenu')} onClick={() => setOpen(false)}>
              <X aria-hidden="true" />
            </IconButton>
          </div>
          <nav className="flex flex-col gap-4">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end
                className={navLinkClass}
                onClick={() => setOpen(false)}
              >
                {t(item.key)}
              </NavLink>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
        </div>
      </Sheet>
    </header>
  )
}
