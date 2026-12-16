import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import type { NavGroup } from '@/shared/types/navigation'
import { cn } from '@/shared/utils/cn'
import { Logo } from '../../atoms'

export interface SidebarProps {
  groups: NavGroup[]
  /** Under the logo (e.g. organization switcher). */
  header?: ReactNode
  /** Pinned to the bottom (e.g. integration status, user). */
  footer?: ReactNode
  /** Called after a link is clicked (closes the mobile drawer). */
  onNavigate?: () => void
  className?: string
}

/** Dashboard sidebar: logo, optional header slot, grouped navigation, footer slot. */
export function Sidebar({ groups, header, footer, onNavigate, className }: SidebarProps) {
  const { t } = useTranslation()

  return (
    <aside
      className={cn(
        'flex h-full w-66 flex-col gap-4 overflow-y-auto border-e border-line-subtle bg-surface px-4 py-7',
        className,
      )}
    >
      <Logo className="ps-3" />
      {header}

      <nav aria-label={t('dashboard.navLabel')} className="flex flex-col gap-1">
        {groups.map((group, index) => (
          <div key={group.labelKey ?? index} className="flex flex-col gap-1">
            {group.labelKey && (
              <p className="mt-2 px-3 text-body-4 font-semibold text-fg-default">
                {t(group.labelKey)}
              </p>
            )}
            {group.items.map(({ to, labelKey, icon: Icon, badge, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'relative flex min-h-11 items-center gap-3 rounded-8 px-3 py-2 text-body-1 transition-colors',
                    isActive
                      ? 'bg-surface-primary text-fg-primary before:absolute before:-start-4 before:h-6 before:w-1 before:rounded-e-4 before:bg-action-primary'
                      : 'text-fg-slate hover:bg-background hover:text-fg-default',
                  )
                }
              >
                <Icon aria-hidden="true" className="size-5 shrink-0" />
                <span className="flex-1">{t(labelKey)}</span>
                {badge !== undefined && badge > 0 && (
                  <span className="min-w-5 rounded-full bg-warning-subtle px-1.5 text-center text-body-4 font-semibold text-fg-default">
                    {badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {footer && <div className="mt-auto flex flex-col gap-6 pt-6">{footer}</div>}
    </aside>
  )
}
