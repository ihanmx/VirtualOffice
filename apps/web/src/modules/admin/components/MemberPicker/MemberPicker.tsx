import { useDeferredValue, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Checkbox } from '@/shared/components/atoms'
import { PersonCell, SearchField } from '@/shared/components/molecules'
import type { TeamMember } from '../../types/admin.types'
import { roleLabelKey } from '../../utils/admin.constants'

export interface MemberPickerProps {
  /** id of the search input (for the field's label). */
  id: string
  people: TeamMember[]
  /** Picked membership ids. */
  value: string[]
  onChange: (ids: string[]) => void
}

/** Pick several members: search by name or phone, tick to add. Those picked at first come first. */
export function MemberPicker({ id, people, value, onChange }: MemberPickerProps) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const search = useDeferredValue(query.trim().toLowerCase())
  // Order fixed while open, so a row doesn't jump away when it is ticked.
  const [first] = useState(() => new Set(value))
  const picked = useMemo(() => new Set(value), [value])

  const shown = useMemo(() => {
    const found = people.filter(
      (p) => !search || p.name.toLowerCase().includes(search) || p.phone.includes(search),
    )
    return [...found.filter((p) => first.has(p.id)), ...found.filter((p) => !first.has(p.id))]
  }, [people, search, first])

  const toggle = (memberId: string, on: boolean) =>
    onChange(on ? [...value, memberId] : value.filter((item) => item !== memberId))

  return (
    <div className="flex flex-col gap-2">
      <SearchField
        id={id}
        aria-label={t('admin.teams.searchMembers')}
        placeholder={t('admin.teams.searchMembers')}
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
            <Checkbox
              id={`${id}-${person.id}`}
              className="flex w-full [&>label]:min-w-0 [&>label]:flex-1 [&>label]:text-fg-default"
              checked={picked.has(person.id)}
              onCheckedChange={(on) => toggle(person.id, on)}
              label={
                <PersonCell
                  name={person.name}
                  tone={person.tone}
                  subtitle={[t(roleLabelKey(person.role)), ...person.teams.map((x) => x.name)].join(
                    ' · ',
                  )}
                />
              }
            />
          </li>
        ))}
        {shown.length === 0 && (
          <li className="px-3 py-8 text-center text-body-3 text-fg-muted">
            {t(people.length ? 'admin.teams.noMatches' : 'admin.teams.noPeople')}
          </li>
        )}
      </ul>
      <p aria-live="polite" className="text-body-4 text-fg-muted">
        {t('admin.teams.picked', { count: value.length })}
      </p>
    </div>
  )
}
