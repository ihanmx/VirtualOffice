import { Menu } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { IconButton } from '../../atoms'

export interface TopbarProps {
  title: string
  subtitle?: string
  /** Right side: search, primary action, icon buttons, user… */
  actions?: ReactNode
  /** Opens the sidebar drawer on small screens. */
  onMenuClick?: () => void
}

/** Dashboard top bar: page title + date on the left, actions on the right. */
export function Topbar({ title, subtitle, actions, onMenuClick }: TopbarProps) {
  const { t } = useTranslation()

  return (
    <header className="sticky top-0 z-20 flex min-h-18 items-center gap-4 border-b border-line-subtle bg-surface px-4 py-3 sm:px-8">
      {onMenuClick && (
        <IconButton className="lg:hidden" aria-label={t('common.openMenu')} onClick={onMenuClick}>
          <Menu aria-hidden="true" />
        </IconButton>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-h6 font-bold text-fg-default">{title}</h1>
        {subtitle && <p className="truncate text-body-4 text-fg-slate">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </header>
  )
}
