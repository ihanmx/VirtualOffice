import { useSiteText } from '../../hooks/useSiteText'

/** Row of customer names under the hero. */
export function ClientsStrip() {
  const { list } = useSiteText('home')
  const clients = list('home.clients')

  return (
    <section className="border-b border-line-soft bg-surface">
      <ul className="web-container flex flex-wrap items-center justify-center gap-x-16 gap-y-4 py-8 lg:justify-between">
        {clients.map((name) => (
          <li key={name} className="text-body-1 font-medium text-fg-muted">
            {name}
          </li>
        ))}
      </ul>
    </section>
  )
}
