import { useTranslatedList } from '@/shared/hooks/useTranslatedList'

/** Row of customer names under the hero. */
export function ClientsStrip() {
  const clients = useTranslatedList('home.clients')

  return (
    <section className="border-b border-line-soft bg-surface">
      <ul className="mx-auto flex max-w-320 flex-wrap items-center justify-center gap-x-16 gap-y-4 px-6 py-8 lg:justify-between lg:px-10">
        {clients.map((name) => (
          <li key={name} className="text-body-1 font-medium text-fg-muted">
            {name}
          </li>
        ))}
      </ul>
    </section>
  )
}
