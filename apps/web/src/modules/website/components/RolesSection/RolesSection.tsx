import { useTranslation } from 'react-i18next'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { SectionHeading } from '../SectionHeading'

interface Role {
  title: string
  body: string
}

/** "Everyone sees what their role allows" — navy section with the 5 roles. */
export function RolesSection() {
  const { t } = useTranslation()
  const roles = useTranslatedList<Role>('home.roles.items')

  return (
    <section className="bg-brand-night py-20 lg:py-24">
      <div className="mx-auto max-w-320 px-6 xl:px-0">
        <SectionHeading
          tone="dark"
          title={t('home.roles.title')}
          subtitle={t('home.roles.subtitle')}
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {roles.map((role) => (
            <li key={role.title} className="min-h-50 rounded-16 bg-night-card p-5">
              <h3 className="text-body-1 font-semibold text-fg-inverse">{role.title}</h3>
              <p className="mt-3 text-body-3 text-fg-inverse">{role.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
