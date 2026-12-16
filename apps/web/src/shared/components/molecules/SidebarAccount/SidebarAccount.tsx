import { LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { UserChip } from '../UserChip'

/** Signed-in user at the bottom of the sidebar, with a sign-out link (UI only). */
export function SidebarAccount({ name, caption }: { name: string; caption?: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center justify-between gap-2 px-2">
      <UserChip name={name} caption={caption} />
      <Link
        to={paths.auth.signIn}
        aria-label={t('common.signOut')}
        className="rounded-8 p-2 text-fg-muted transition-colors hover:bg-background hover:text-fg-default"
      >
        <LogOut aria-hidden="true" className="size-5 rtl:rotate-180" />
      </Link>
    </div>
  )
}
