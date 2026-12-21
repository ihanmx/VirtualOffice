import { Hand, Maximize2, X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { initialsOf } from '@/shared/components/atoms'
import type { CallParticipant } from '@/shared/types/office'
import { cn } from '@/shared/utils/cn'

const keyOf = (person: CallParticipant) => person.id ?? person.name

/** Name, "muted" and raised hand on a tile. */
function TileLabels({ person, large = false }: { person: CallParticipant; large?: boolean }) {
  const { t } = useTranslation()
  return (
    <>
      {person.hand && (
        <span
          title={t('office.handRaised')}
          className="absolute start-2 top-2 flex size-6 items-center justify-center rounded-full bg-warning text-brand-night"
        >
          <Hand aria-hidden="true" className="size-3.5" />
          <span className="sr-only">{t('office.handRaised')}</span>
        </span>
      )}
      <span
        className={cn(
          'absolute end-2 bottom-2 rounded-4 bg-brand-night/80 px-1.5 py-0.5 text-white',
          large ? 'text-body-3' : 'text-body-4',
        )}
      >
        {person.isYou ? t('office.you') : person.name}
        {person.muted && ` · ${t('office.muted')}`}
      </span>
    </>
  )
}

/**
 * Video tiles of the people in your call: their video when on, else their initials. A tile with
 * video (camera or shared screen) opens large on click.
 */
export function CallTiles({ participants }: { participants: CallParticipant[] }) {
  const { t } = useTranslation()
  const [expandedKey, setExpandedKey] = useState<string | null>(null)
  // Follow the live list: when their video stops, the viewer closes.
  const expanded = participants.find((person) => keyOf(person) === expandedKey && person.video)
  if (!participants.length) return null
  return (
    <>
      <ul
        aria-label={t('office.call')}
        className="flex max-w-full gap-3 overflow-x-auto rounded-16 border border-line-strong/40 bg-brand-night p-2 shadow-xl"
      >
        {participants.map((person) => {
          const tile = cn(
            'relative flex h-24 w-36 shrink-0 items-center justify-center overflow-hidden rounded-12',
            person.gradient,
            person.speaking && 'ring-2 ring-success',
          )
          return (
            <li key={keyOf(person)}>
              {person.video ? (
                <button
                  type="button"
                  onClick={() => setExpandedKey(keyOf(person))}
                  aria-label={t('office.expand', {
                    name: person.isYou ? t('office.you') : person.name,
                  })}
                  className={cn(tile, 'group cursor-zoom-in')}
                >
                  {person.video}
                  <span className="absolute end-2 top-2 flex size-6 items-center justify-center rounded-full bg-brand-night/80 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 aria-hidden="true" className="size-3.5" />
                  </span>
                  <TileLabels person={person} />
                </button>
              ) : (
                <div className={tile}>
                  <span aria-hidden="true" className="text-h5 font-bold text-white">
                    {initialsOf(person.name)}
                  </span>
                  <TileLabels person={person} />
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <Dialog.Root open={!!expanded} onOpenChange={(open) => !open && setExpandedKey(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-brand-night/90" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-4 z-50 flex flex-col gap-3 focus:outline-none sm:inset-8"
          >
            <div className="flex items-center justify-between gap-3 text-white">
              <Dialog.Title className="text-h6 font-semibold">
                {expanded && (expanded.isYou ? t('office.you') : expanded.name)}
              </Dialog.Title>
              <Dialog.Close
                aria-label={t('office.closeExpanded')}
                className="flex size-10 cursor-pointer items-center justify-center rounded-8 border border-line-strong/40 hover:bg-night-card"
              >
                <X aria-hidden="true" className="size-5" />
              </Dialog.Close>
            </div>
            {/* The same track in a second <video>: shown whole (contain), not cropped. */}
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-16 bg-black [&_video]:object-contain">
              {expanded?.video}
              {expanded && <TileLabels person={expanded} large />}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
