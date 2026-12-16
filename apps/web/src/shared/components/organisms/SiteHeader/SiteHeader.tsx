import { Menu, Moon, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router'
import { paths } from '@/app/router/paths'
import { useTheme } from '@/shared/hooks/useTheme'
import { cn } from '@/shared/utils/cn'
import { buttonVariants, Logo } from '../../atoms'

const NAV_ITEMS = [
  { to: paths.home, key: 'nav.home' },
  { to: paths.web.features, key: 'nav.features' },
  { to: paths.web.about, key: 'nav.about' },
  { to: paths.web.pricing, key: 'nav.pricing' },
  { to: paths.web.security, key: 'nav.security' },
  { to: paths.web.help, key: 'nav.help' },
] as const

const iconButton =
  'flex size-10 cursor-pointer items-center justify-center rounded-8 border border-line-subtle bg-background text-fg-default transition-colors hover:bg-action-ghost-hover'

/** Public website navbar — source: docs/ui/01-web (top bar). Collapses into a menu below lg. */
export function SiteHeader() {
  const { t, i18n } = useTranslation()
  const { resolvedTheme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)

  const isArabic = i18n.language === 'ar'
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'text-body-1 transition-colors',
      isActive ? 'text-fg-accent' : 'text-fg-slate hover:text-fg-default',
    )

  const actions = (
    <>
      <button
        type="button"
        className={iconButton}
        aria-label={t('nav.switchLanguage')}
        onClick={() => void i18n.changeLanguage(isArabic ? 'en' : 'ar')}
      >
        {isArabic ? 'EN' : 'ع'}
      </button>
      <button
        type="button"
        className={iconButton}
        aria-label={t('nav.toggleTheme')}
        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      >
        <Moon aria-hidden="true" className="size-5" />
      </button>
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
      <div className="mx-auto flex h-21 max-w-320 items-center justify-between gap-6 px-6 xl:px-0">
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

        <button
          type="button"
          className={cn(iconButton, 'lg:hidden')}
          aria-label={t(open ? 'nav.closeMenu' : 'nav.openMenu')}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>

      {open && (
        <div className="absolute inset-x-0 top-full flex flex-col gap-6 bg-surface px-6 pb-6 shadow-lg lg:hidden">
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
      )}
    </header>
  )
}
