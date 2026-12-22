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

/** Public website navbar — source: docs/ui/01-web (top bar). Collapses into a menu below xl. */
export function SiteHeader() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'text-body-1 transition-colors max-xl:py-2',
      isActive ? 'text-fg-accent' : 'text-fg-slate hover:text-fg-default',
    )

  const links = (
    <>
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
      <div className="web-container flex h-18 items-center justify-between gap-6 xl:h-21">
        <Link to={paths.home} className="ps-2.5">
          <Logo size="sm" />
        </Link>

        <nav className="hidden items-center gap-7 xl:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end className={navLinkClass}>
              {t(item.key)}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 xl:flex">
          <LanguageToggle />
          <ThemeToggle />
          {links}
        </div>

        <div className="flex items-center gap-2.5 xl:hidden">
          <LanguageToggle />
          <ThemeToggle />
          <IconButton aria-label={t('common.openMenu')} onClick={() => setOpen(true)}>
            <Menu aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen} title={t('common.openMenu')} side="top">
        <div className="flex flex-col gap-6 px-6 pt-6 pb-8">
          <div className="flex items-center justify-between">
            <Logo size="sm" />
            <IconButton aria-label={t('common.closeMenu')} onClick={() => setOpen(false)}>
              <X aria-hidden="true" />
            </IconButton>
          </div>
          <nav className="flex flex-col gap-1">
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
          <div className="grid grid-cols-2 gap-2.5">{links}</div>
        </div>
      </Sheet>
    </header>
  )
}
