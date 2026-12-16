import { useTranslation } from 'react-i18next'
import { Avatar } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'
import type { OnlineMember } from '../../types/admin.types'

/** Dark overlay listing who is online and where (virtual office). */
export function OnlinePanel({
  members,
  total,
  className,
}: {
  members: OnlineMember[]
  total: number
  className?: string
}) {
  const { t } = useTranslation()
  return (
    <section
      aria-label={t('admin.office.online', { count: total })}
      className={cn('rounded-16 bg-brand-night/95 p-4 text-fg-inverse', className)}
    >
      <h2 className="text-body-3 font-semibold">{t('admin.office.online', { count: total })}</h2>
      <ul className="mt-3 flex max-h-100 flex-col gap-3 overflow-y-auto">
        {members.map((member) => (
          <li key={member.name} className="flex items-center gap-2.5">
            <Avatar name={member.name} tone={member.tone} size="sm" className="size-7" />
            <span>
              <span className="block text-body-3">{member.name}</span>
              <span className="block text-body-4 text-fg-muted">{member.place}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
