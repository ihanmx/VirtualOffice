import { RotateCcw, UserPlus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { AccessLinkValues } from '@/shared/schema/accessLink.schema'
import type { OfficeSnapshot } from '@/shared/types/office'
import { Button } from '../../atoms'
import {
  CallControls,
  CallTiles,
  OnlinePanel,
  PageHeader,
  type CallControlsProps,
} from '../../molecules'
import { CreateAccessLinkDialog } from '../CreateAccessLinkDialog'
import { OfficeScene } from '../OfficeScene'

/** The live canvas with the overlays on top, or the office picture when there is no live world. */
function OfficeStage({
  scene,
  alt,
  children,
}: {
  scene?: ReactNode
  alt: string
  children: ReactNode
}) {
  if (!scene) {
    return (
      <OfficeScene alt={alt} className="rounded-24 shadow-none">
        {children}
      </OfficeScene>
    )
  }
  return (
    <div className="relative h-[min(44rem,75vh)] min-h-96 overflow-hidden rounded-24 bg-brand-night">
      {scene}
      {children}
    </div>
  )
}

export interface VirtualOfficeViewProps {
  office: OfficeSnapshot
  /** "Leave" in the call toolbar. */
  onLeave: () => void
  /** "Invite" → create access link (admins; hidden without it). */
  onCreateLink?: (link: AccessLinkValues) => void
  /** Shown first in the header, e.g. the attendance tracker status. */
  status?: ReactNode
  /** The live 2D office (canvas). Without it, the office picture is shown. */
  scene?: ReactNode
  /** "Reset view": recentre the live office. */
  onResetView?: () => void
  /** Live call state and actions (media session); without it the toolbar is local only. */
  callControls?: Omit<CallControlsProps, 'onLeave'>
  /** At the end of the call toolbar, over the office: host controls (admins, mentors). */
  hostControls?: ReactNode
  /** Below the office: e.g. guests waiting to be let in, the room chat. */
  aside?: ReactNode
}

/**
 * Virtual office page body, the same for every role: header (Reset view, Invite), office scene with
 * who is online, your room, call tiles and controls.
 * The scene is the live PixiJS world when the page passes one (modules/world), else the office
 * picture; the call tiles/controls are placeholders until LiveKit (Sprint 6).
 */
export function VirtualOfficeView({
  office,
  onLeave,
  onCreateLink,
  status,
  scene,
  onResetView,
  callControls,
  hostControls,
  aside,
}: VirtualOfficeViewProps) {
  const { t } = useTranslation()
  const [inviteOpen, setInviteOpen] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        className="items-center"
        title={t('dashboard.nav.office')}
        subtitle={t('office.subtitle', { name: office.name })}
        actions={
          <>
            {status}
            <Button
              size="md"
              variant="neutral"
              className="border-line-strong px-4 text-fg-slate"
              onClick={onResetView}
              disabled={!onResetView || !scene}
            >
              <RotateCcw aria-hidden="true" />
              {t('office.resetView')}
            </Button>
            {onCreateLink && (
              <Button size="md" className="px-4" onClick={() => setInviteOpen(true)}>
                <UserPlus aria-hidden="true" />
                {t('office.invite')}
              </Button>
            )}
          </>
        }
      />

      <OfficeStage scene={scene} alt={t('home.hero.illustrationAlt')}>
        <OnlinePanel
          members={office.online}
          total={office.onlineCount}
          className="absolute start-6 top-6 hidden w-57 md:block"
        />

        <p className="absolute end-6 top-9 rounded-12 bg-brand-night/95 px-3 py-2 text-fg-inverse">
          <span className="block text-body-4 text-fg-muted">{t('office.youAreIn')}</span>
          <span className="block text-h6">{office.currentRoom}</span>
        </p>

        {/* Full width for centring only: the canvas behind stays clickable and draggable. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center gap-3 sm:bottom-6 [&>*]:pointer-events-auto">
          <CallTiles participants={office.call} />
          <CallControls onLeave={onLeave} {...callControls}>
            {hostControls}
          </CallControls>
        </div>

        <p className="absolute end-6 bottom-6 hidden max-w-56 rounded-12 bg-brand-night/90 px-3 py-2 text-body-4 text-fg-muted 2xl:block">
          {t('office.hint')}
        </p>
      </OfficeStage>

      {aside}

      <CreateAccessLinkDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        rooms={office.rooms}
        onCreate={onCreateLink}
      />
    </div>
  )
}
