import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useMatches } from 'react-router'
import { useToday } from '@/shared/hooks/useToday'
import type { NavGroup } from '@/shared/types/navigation'
import { cn } from '@/shared/utils/cn'
import { Sidebar, Topbar } from '../../organisms'

/** Put `handle: { titleKey }` on a route to set the top bar title. */
export interface DashboardRouteHandle {
  titleKey?: string
}

export interface DashboardLayoutProps {
  navGroups: NavGroup[]
  sidebarHeader?: ReactNode
  sidebarFooter?: ReactNode
  topbarActions?: ReactNode
}

/**
 * Role dashboards shell (admin, mentor, student): sidebar + top bar + page.
 * Below lg the sidebar becomes a drawer opened from the top bar.
 */
export function DashboardLayout({
  navGroups,
  sidebarHeader,
  sidebarFooter,
  topbarActions,
}: DashboardLayoutProps) {
  const { t, i18n } = useTranslation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const now = useToday()

  const titleKey = useMatches()
    .map((match) => (match.handle as DashboardRouteHandle | undefined)?.titleKey)
    .filter(Boolean)
    .at(-1)
  const today = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(now)

  const sidebar = (
    <Sidebar
      groups={navGroups}
      header={sidebarHeader}
      footer={sidebarFooter}
      onNavigate={() => setDrawerOpen(false)}
    />
  )

  return (
    <div className="flex min-h-dvh bg-background">
      <div className="sticky top-0 hidden h-dvh shrink-0 lg:block">{sidebar}</div>

      <div
        className={cn('fixed inset-0 z-40 lg:hidden', drawerOpen ? 'block' : 'hidden')}
        aria-hidden={!drawerOpen}
      >
        <button
          type="button"
          aria-label={t('common.closeMenu')}
          className="absolute inset-0 bg-fg-default/40"
          onClick={() => setDrawerOpen(false)}
        />
        <div className="relative h-full w-fit">{sidebar}</div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={titleKey ? t(titleKey) : ''}
          subtitle={today}
          actions={topbarActions}
          onMenuClick={() => setDrawerOpen(true)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
