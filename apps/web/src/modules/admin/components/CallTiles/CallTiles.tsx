import { useTranslation } from 'react-i18next'
import { initialsOf } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'
import type { CallParticipant } from '../../types/admin.types'

/** Video tiles of the people in your proximity call (placeholders until LiveKit is connected). */
export function CallTiles({ participants }: { participants: CallParticipant[] }) {
  const { t } = useTranslation()
  return (
    <ul
      aria-label={t('admin.office.call')}
      className="flex gap-3 rounded-16 border border-line-strong/40 bg-brand-night p-2"
    >
      {participants.map((person) => (
        <li
          key={person.name}
          className={cn(
            'relative flex h-24 w-36 items-center justify-center rounded-12',
            person.gradient,
          )}
        >
          <span aria-hidden="true" className="text-h5 font-bold text-white">
            {initialsOf(person.name)}
          </span>
          <span className="absolute end-2 bottom-2 rounded-4 bg-brand-night/80 px-1.5 py-0.5 text-body-4 text-white">
            {person.isYou ? t('admin.office.you') : person.name}
          </span>
        </li>
      ))}
    </ul>
  )
}
