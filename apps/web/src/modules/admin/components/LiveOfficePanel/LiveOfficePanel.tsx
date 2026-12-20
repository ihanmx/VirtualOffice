import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Avatar } from '@/shared/components/atoms'
import { Panel } from '@/shared/components/molecules'
import { cn } from '@/shared/utils/cn'
import { useLiveMembers } from '../../hooks/useOverview'

/** Who is in the virtual office right now and where (mock until the world server exists). */
export function LiveOfficePanel() {
  const live = useLiveMembers()
  const { t } = useTranslation()

  return (
    <Panel
      title={t('admin.overview.live.title')}
      action={
        <Link
          to={paths.admin.office}
          className="text-body-4 text-brand-to hover:text-fg-link-hover"
        >
          {t('dashboard.enterOffice')}
        </Link>
      }
      className="h-full"
    >
      <ul className="flex flex-col gap-4">
        {live.map((member) => (
          <li key={member.name} className="flex items-center gap-2">
            <Avatar name={member.name} tone={member.tone} />
            <div className="min-w-0 flex-1">
              <p className="text-body-1 font-semibold text-fg-default">{member.name}</p>
              <p className="text-body-4 text-fg-slate">
                {member.place} · {t(`admin.overview.live.${member.state}`)}
              </p>
            </div>
            <span
              role="img"
              aria-label={t(`admin.overview.live.${member.state}`)}
              className={cn(
                'size-2 rounded-full',
                member.state === 'conversation' ? 'bg-warning-hover' : 'bg-success',
              )}
            />
          </li>
        ))}
      </ul>
    </Panel>
  )
}
