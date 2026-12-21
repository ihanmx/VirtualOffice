import { Check, ChevronsUpDown } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { useTranslation } from 'react-i18next'
import { Avatar } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'
import {
  menuContentClass,
  menuItemClass,
  menuSeparatorClass,
  type MenuAction,
} from '../AccountMenu'

export interface OrgOption {
  id: string
  name: string
  /** Your role there, already translated ("Admin", "Student"…). */
  role: string
  timezone: string
}

export interface OrgSwitcherProps {
  organizations: OrgOption[]
  activeId: string
  onSwitch: (organizationId: string) => void
  /** Rows under the organizations, e.g. Organization settings, Members. */
  actions?: MenuAction[]
}

function OrgSummary({ org }: { org: OrgOption }) {
  return (
    <>
      <Avatar name={org.name} tone="pastel" size="md" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-body-3 font-semibold text-fg-default">{org.name}</span>
        <span className="block truncate text-body-4 text-fg-slate">
          {org.role} · {org.timezone}
        </span>
      </span>
    </>
  )
}

const box = 'flex w-full items-center gap-2.5 rounded-12 border border-line-strong p-2.5 text-start'

/**
 * Active organization; opens a menu to switch organization (when you belong to more than one)
 * and with the organization's actions.
 */
export function OrgSwitcher({ organizations, activeId, onSwitch, actions = [] }: OrgSwitcherProps) {
  const { t } = useTranslation()
  const active = organizations.find((org) => org.id === activeId) ?? organizations[0]
  if (!active) return null
  const canSwitch = organizations.length > 1

  if (!canSwitch && actions.length === 0) {
    return (
      <div className={box}>
        <OrgSummary org={active} />
      </div>
    )
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={t(canSwitch ? 'dashboard.switchOrganization' : 'dashboard.organizationMenu')}
        className={cn(box, 'cursor-pointer transition-colors hover:bg-background')}
      >
        <OrgSummary org={active} />
        <ChevronsUpDown aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className={cn(menuContentClass, 'w-(--radix-dropdown-menu-trigger-width)')}
        >
          {canSwitch && (
            <>
              <DropdownMenu.Label className="px-2.5 py-1.5 text-body-4 text-fg-slate">
                {t('dashboard.organizations')}
              </DropdownMenu.Label>
              <DropdownMenu.RadioGroup value={active.id} onValueChange={onSwitch}>
                {organizations.map((org) => (
                  <DropdownMenu.RadioItem
                    key={org.id}
                    value={org.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-8 p-2 outline-none data-highlighted:bg-background"
                  >
                    <OrgSummary org={org} />
                    <DropdownMenu.ItemIndicator>
                      <Check aria-hidden="true" className="size-4 text-fg-primary" />
                    </DropdownMenu.ItemIndicator>
                  </DropdownMenu.RadioItem>
                ))}
              </DropdownMenu.RadioGroup>
              {actions.length > 0 && <DropdownMenu.Separator className={menuSeparatorClass} />}
            </>
          )}
          {actions.map(({ label, icon: Icon, onSelect }) => (
            <DropdownMenu.Item key={label} className={menuItemClass} onSelect={onSelect}>
              <Icon aria-hidden="true" />
              {label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
