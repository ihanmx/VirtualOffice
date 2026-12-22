import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Checkbox } from '@/shared/components/atoms'
import { PeopleList, PersonCell } from '@/shared/components/molecules'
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
  // Order fixed while open, so a row doesn't jump away when it is ticked.
  const [first] = useState(() => new Set(value))
  const picked = useMemo(() => new Set(value), [value])
  const ordered = useMemo(
    () => [...people.filter((p) => first.has(p.id)), ...people.filter((p) => !first.has(p.id))],
    [people, first],
  )

  const toggle = (memberId: string, on: boolean) =>
    onChange(on ? [...value, memberId] : value.filter((item) => item !== memberId))

  return (
    <div className="flex flex-col gap-2">
      <PeopleList
        id={id}
        people={ordered}
        searchLabel={t('common.searchPeople')}
        emptyText={t('admin.teams.noPeople')}
      >
        {(person) => (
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
        )}
      </PeopleList>
      <p aria-live="polite" className="text-body-4 text-fg-muted">
        {t('admin.teams.picked', { count: value.length })}
      </p>
    </div>
  )
}
