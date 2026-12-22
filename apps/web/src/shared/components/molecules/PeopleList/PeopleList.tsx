import { useDeferredValue, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { SearchField } from '../SearchField'

export interface PeopleListProps<T> {
  /** id of the search input (for the field's label). */
  id: string
  people: T[]
  searchLabel: string
  /** Shown when there is nobody to choose from. */
  emptyText: string
  /** One person's row: a checkbox, a button… */
  children: (person: T) => ReactNode
}

/** People to choose from: search by name or phone, and a scrolling list. */
export function PeopleList<T extends { id: string; name: string; phone?: string }>({
  id,
  people,
  searchLabel,
  emptyText,
  children,
}: PeopleListProps<T>) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const search = useDeferredValue(query.trim().toLowerCase())
  const shown = useMemo(
    () =>
      people.filter(
        (p) => !search || p.name.toLowerCase().includes(search) || p.phone?.includes(search),
      ),
    [people, search],
  )

  return (
    <div className="flex flex-col gap-2">
      <SearchField
        id={id}
        aria-label={searchLabel}
        placeholder={searchLabel}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        // Enter searches; it must not send the form around it.
        onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
      />
      <ul className="h-64 overflow-y-auto rounded-12 border border-line-strong p-2">
        {shown.map((person) => (
          <li
            key={person.id}
            className="rounded-8 px-2 py-1.5 [contain-intrinsic-size:auto_3rem] [content-visibility:auto] hover:bg-surface-sunken"
          >
            {children(person)}
          </li>
        ))}
        {shown.length === 0 && (
          <li className="px-3 py-8 text-center text-body-3 text-fg-muted">
            {people.length ? t('common.noPersonMatches') : emptyText}
          </li>
        )}
      </ul>
    </div>
  )
}
