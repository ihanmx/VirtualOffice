import { useTranslation } from 'react-i18next'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { cn } from '@/shared/utils/cn'
import { SectionHeading } from '../SectionHeading'

interface Member {
  initials: string
  name: string
  role: string
  bio: string
  status: string
}

/** Presence dot per member (same order as the locale items). */
const STATUS_DOTS = ['bg-success', 'bg-error', 'bg-success', 'bg-warning']

/** About → "The team": gradient avatar header with a presence chip, then name, role and bio. */
export function TeamSection() {
  const { t } = useTranslation()
  const members = useTranslatedList<Member>('about.team.items')

  return (
    <section className="bg-surface py-14 sm:py-20 lg:py-24">
      <div className="web-container">
        <SectionHeading title={t('about.team.title')} />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((member, index) => (
            <li
              key={member.name}
              className="overflow-hidden rounded-24 border border-line-soft bg-surface"
            >
              <div className="relative flex h-36 items-center justify-center bg-linear-to-b from-brand-from via-brand-via to-brand-to sm:h-45">
                <span className="text-h2 font-bold text-white">{member.initials}</span>
                <span className="absolute start-4 bottom-3 flex items-center gap-1.5 rounded-full bg-brand-night px-3 py-1 text-body-4 text-fg-inverse">
                  <span
                    aria-hidden="true"
                    className={cn('size-1.5 rounded-full', STATUS_DOTS[index])}
                  />
                  {member.status}
                </span>
              </div>
              <div className="p-4 pb-6 sm:pb-12">
                <h3 className="text-h6 font-bold text-fg-default">{member.name}</h3>
                <p className="mt-3 text-body-2 text-brand-to">{member.role}</p>
                <p className="mt-3 text-body-3 text-fg-slate">{member.bio}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
