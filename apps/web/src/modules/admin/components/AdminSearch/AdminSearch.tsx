import { UserRound } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { CommandSearch, type CommandSearchGroup } from '@/shared/components/organisms'
import { useMemberships } from '../../hooks/useMembers'
import { adminNavigation } from '../../utils/admin.navigation'

/** Admin top-bar search: jump to a page, or find a person (opens Members filtered to them). */
export function AdminSearch({ className }: { className?: string }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const memberships = useMemberships()

  const groups = useMemo<CommandSearchGroup[]>(
    () => [
      {
        heading: t('commandSearch.pages'),
        items: adminNavigation
          .flatMap((group) => group.items)
          .map(({ to, labelKey, icon: Icon }) => ({
            id: to,
            label: t(labelKey),
            icon: <Icon />,
            onSelect: () => void navigate(to),
          })),
      },
      {
        heading: t('commandSearch.people'),
        items: (memberships.data ?? [])
          .filter((m) => m.status !== 'deactivated')
          .map((m) => ({
            id: m.id,
            label: m.user.name,
            hint: t(`roles.${m.role === 'admin' ? 'org_admin' : m.role}`),
            icon: <UserRound />,
            keywords: [m.user.phone ?? '', ...m.teams.map((team) => team.name)],
            onSelect: () =>
              void navigate(`${paths.admin.members}?search=${encodeURIComponent(m.user.name)}`),
          })),
      },
    ],
    [t, navigate, memberships.data],
  )

  return <CommandSearch groups={groups} placeholder={t('dashboard.search')} className={className} />
}
