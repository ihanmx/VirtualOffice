import { LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { UserChip } from '../UserChip'

export interface SidebarAccountProps {
  name: string
  caption?: string
  onSignOut: () => void
}

/** Signed-in user at the bottom of the sidebar, with a sign-out button. */
export function SidebarAccount({ name, caption, onSignOut }: SidebarAccountProps) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center justify-between gap-2 px-2">
      <UserChip name={name} caption={caption} />
      <button
        type="button"
        onClick={onSignOut}
        aria-label={t('common.signOut')}
        className="cursor-pointer rounded-8 p-2 text-fg-muted transition-colors hover:bg-background hover:text-fg-default"
      >
        <LogOut aria-hidden="true" className="size-5 rtl:rotate-180" />
      </button>
    </div>
  )
}
