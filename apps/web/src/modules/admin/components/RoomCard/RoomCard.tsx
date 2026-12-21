import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button, buttonVariants, Spinner } from '@/shared/components/atoms'
import { AvatarGroup, StatusBadge } from '@/shared/components/molecules'
import { cn } from '@/shared/utils/cn'
import type { Room } from '../../types/admin.types'
import { ROOM_ACCESS_TONES } from '../../utils/rooms'

const actionClass = 'border-line-strong px-4 text-fg-slate'

export interface RoomCardProps {
  room: Room
  /** Header image (see roomVisual). */
  visual: string
  onEditRules: (room: Room) => void
  /** The office the room is in: "Go to" opens that office. */
  officeId?: string
  /** Waiting for the server: drawn see-through and pulsing, with what is happening. */
  pending?: 'creating' | 'saving' | 'deleting'
}

/** Room tile: colour header, access badge, who is inside, go / access rules. */
export function RoomCard({ room, visual, onEditRules, pending, officeId }: RoomCardProps) {
  const { t } = useTranslation()
  const inside = t('admin.rooms.inside', { count: room.inside.length })

  return (
    <article
      aria-busy={pending ? true : undefined}
      className={cn(
        'relative overflow-hidden rounded-24 border border-line-strong bg-surface',
        pending && 'pointer-events-none animate-pulse opacity-60',
      )}
    >
      {pending && (
        <span className="absolute start-3 top-3 flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-body-4 font-semibold text-fg-default shadow-sm">
          <Spinner size="sm" />
          {t(`feedback.rooms.pending.${pending}`)}
        </span>
      )}
      <img src={visual} alt="" className="h-30 w-full object-cover" />
      <div className="px-4 pt-7 pb-8">
        <h3 className="text-body-1 font-semibold text-fg-default">{room.name}</h3>
        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <StatusBadge tone={ROOM_ACCESS_TONES[room.access]}>
            {t(`admin.rooms.access.${room.access}`)}
          </StatusBadge>
          <span className="text-body-3 text-fg-slate">{inside}</span>
          <AvatarGroup
            people={room.inside}
            label={`${inside}: ${room.inside.map((p) => p.name).join(', ')}`}
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to={
              officeId
                ? `${paths.admin.office}?office=${encodeURIComponent(officeId)}`
                : paths.admin.office
            }
            className={cn(buttonVariants({ variant: 'neutral', size: 'md' }), actionClass)}
            tabIndex={pending ? -1 : undefined}
          >
            {t('admin.rooms.goTo')}
          </Link>
          <Button
            variant="neutral"
            size="md"
            className={actionClass}
            disabled={!!pending}
            onClick={() => onEditRules(room)}
          >
            {t('admin.rooms.rules')}
          </Button>
        </div>
      </div>
    </article>
  )
}
