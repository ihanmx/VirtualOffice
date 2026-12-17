import { ChevronsUpDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Avatar } from '@/shared/components/atoms'

export interface OrgSwitcherProps {
  name: string
  role: string
  timezone: string
}

/** Current organization (switching between organizations comes with the API). */
export function OrgSwitcher({ name, role, timezone }: OrgSwitcherProps) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      aria-label={t('dashboard.switchOrganization')}
      className="flex w-full cursor-pointer items-center gap-2.5 rounded-12 border border-line-strong p-2.5 text-start transition-colors hover:bg-background"
    >
      <Avatar name={name} tone="pastel" size="md" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-body-3 font-semibold text-fg-default">{name}</span>
        <span className="block truncate text-body-4 text-fg-slate">
          {role} · {timezone}
        </span>
      </span>
      <ChevronsUpDown aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
    </button>
  )
}
