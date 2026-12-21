import { ChevronDown, Languages, LogOut, type LucideIcon } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils/cn'
import { Avatar } from '../../atoms'

/** One menu row: icon, label, what it does. */
export interface MenuAction {
  label: string
  icon: LucideIcon
  onSelect: () => void
}

export interface AccountMenuProps {
  name: string
  /** Second line, e.g. the role. */
  caption?: string
  /** Rows between the header and the language switch, e.g. Preferences. */
  actions: MenuAction[]
  onSignOut: () => void
  className?: string
}

export const menuContentClass =
  'z-50 min-w-56 rounded-12 border border-line-strong bg-surface p-1 shadow-lg'
export const menuItemClass =
  'flex cursor-pointer items-center gap-2.5 rounded-8 px-2.5 py-2 text-body-3 text-fg-default outline-none data-highlighted:bg-background [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-slate'
export const menuSeparatorClass = 'my-1 h-px bg-line-subtle'

/** The top-bar avatar: opens your account menu (actions, language, sign out). */
export function AccountMenu({ name, caption, actions, onSignOut, className }: AccountMenuProps) {
  const { t, i18n } = useTranslation()
  const isArabic = i18n.language === 'ar'

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={t('dashboard.accountMenu')}
        className={cn(
          'flex min-w-0 cursor-pointer items-center gap-2.5 rounded-12 p-1 pe-2 text-start transition-colors hover:bg-background focus-visible:ring-1 focus-visible:ring-line-focused focus-visible:outline-none',
          className,
        )}
      >
        <Avatar name={name} tone="pastel" />
        {/* Small screens: the avatar alone. */}
        <span className="hidden min-w-0 md:block">
          <span className="block truncate text-body-3 font-semibold text-fg-default">{name}</span>
          {caption && <span className="block truncate text-body-4 text-fg-slate">{caption}</span>}
        </span>
        <ChevronDown aria-hidden="true" className="hidden size-4 shrink-0 text-fg-muted md:block" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={6} className={menuContentClass}>
          <DropdownMenu.Label className="px-2.5 py-2">
            <span className="block truncate text-body-3 font-semibold text-fg-default">{name}</span>
            {caption && <span className="block truncate text-body-4 text-fg-slate">{caption}</span>}
          </DropdownMenu.Label>
          <DropdownMenu.Separator className={menuSeparatorClass} />
          {actions.map(({ label, icon: Icon, onSelect }) => (
            <DropdownMenu.Item key={label} className={menuItemClass} onSelect={onSelect}>
              <Icon aria-hidden="true" />
              {label}
            </DropdownMenu.Item>
          ))}
          <DropdownMenu.Item
            className={menuItemClass}
            onSelect={() => void i18n.changeLanguage(isArabic ? 'en' : 'ar')}
          >
            <Languages aria-hidden="true" />
            {/* Named in the language you switch to, so it can be found by those who need it. */}
            <span lang={isArabic ? 'en' : 'ar'}>{isArabic ? 'English' : 'العربية'}</span>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className={menuSeparatorClass} />
          <DropdownMenu.Item
            className={cn(menuItemClass, 'text-fg-error [&_svg]:text-fg-error')}
            onSelect={onSignOut}
          >
            <LogOut aria-hidden="true" className="rtl:rotate-180" />
            {t('common.signOut')}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
