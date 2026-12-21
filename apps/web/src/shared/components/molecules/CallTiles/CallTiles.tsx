import { Hand } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { initialsOf } from '@/shared/components/atoms'
import type { CallParticipant } from '@/shared/types/office'
import { cn } from '@/shared/utils/cn'

/** Video tiles of the people in your call: their video when on, else their initials. */
export function CallTiles({ participants }: { participants: CallParticipant[] }) {
  const { t } = useTranslation()
  if (!participants.length) return null
  return (
    <ul
      aria-label={t('office.call')}
      className="flex max-w-full gap-3 overflow-x-auto rounded-16 border border-line-strong/40 bg-brand-night p-2"
    >
      {participants.map((person) => (
        <li
          key={person.id ?? person.name}
          className={cn(
            'relative flex h-24 w-36 shrink-0 items-center justify-center overflow-hidden rounded-12',
            person.gradient,
            person.speaking && 'ring-2 ring-success',
          )}
        >
          {person.video ?? (
            <span aria-hidden="true" className="text-h5 font-bold text-white">
              {initialsOf(person.name)}
            </span>
          )}
          {person.hand && (
            <span
              title={t('office.handRaised')}
              className="absolute start-2 top-2 flex size-6 items-center justify-center rounded-full bg-warning text-brand-night"
            >
              <Hand aria-hidden="true" className="size-3.5" />
              <span className="sr-only">{t('office.handRaised')}</span>
            </span>
          )}
          <span className="absolute end-2 bottom-2 rounded-4 bg-brand-night/80 px-1.5 py-0.5 text-body-4 text-white">
            {person.isYou ? t('office.you') : person.name}
            {person.muted && ` · ${t('office.muted')}`}
          </span>
        </li>
      ))}
    </ul>
  )
}
