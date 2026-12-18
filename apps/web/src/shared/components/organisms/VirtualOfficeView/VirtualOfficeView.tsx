import { RotateCcw, UserPlus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { AccessLinkValues } from '@/shared/schema/accessLink.schema'
import type { OfficeSnapshot } from '@/shared/types/office'
import { Button } from '../../atoms'
import { CallControls, CallTiles, OnlinePanel, PageHeader } from '../../molecules'
import { CreateAccessLinkDialog } from '../CreateAccessLinkDialog'
import { OfficeScene } from '../OfficeScene'

export interface VirtualOfficeViewProps {
  office: OfficeSnapshot
  /** "Leave" in the call toolbar. */
  onLeave: () => void
  /** "Invite" → create access link. */
  onCreateLink?: (link: AccessLinkValues) => void
  /** Shown first in the header, e.g. the attendance tracker status. */
  status?: ReactNode
}

/**
 * Virtual office page body, the same for every role: header (Reset view, Invite), office scene with
 * who is online, your room, call tiles and controls.
 * UI only: the scene is the office render until the PixiJS world (Sprint 5), and the call
 * tiles/controls are placeholders until LiveKit (Sprint 6).
 */
export function VirtualOfficeView({
  office,
  onLeave,
  onCreateLink,
  status,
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
            {/* TODO(realtime): reset the camera of the PixiJS world. */}
            <Button variant="neutral" className="border-line-strong px-4 text-fg-slate">
              <RotateCcw aria-hidden="true" />
              {t('office.resetView')}
            </Button>
            <Button className="px-4" onClick={() => setInviteOpen(true)}>
              <UserPlus aria-hidden="true" />
              {t('office.invite')}
            </Button>
          </>
        }
      />

      <OfficeScene alt={t('home.hero.illustrationAlt')} className="rounded-24 shadow-none">
        <OnlinePanel
          members={office.online}
          total={office.onlineCount}
          className="absolute start-6 top-6 hidden w-57 md:block"
        />

        <p className="absolute end-6 top-9 rounded-12 bg-brand-night/95 px-3 py-2 text-fg-inverse">
          <span className="block text-body-4 text-fg-muted">{t('office.youAreIn')}</span>
          <span className="block text-h6">{office.currentRoom}</span>
        </p>

        <div className="absolute inset-x-0 bottom-4 flex flex-col items-center gap-3 sm:bottom-6">
          <CallTiles participants={office.call} />
          <CallControls onLeave={onLeave} />
        </div>

        <p className="absolute end-6 bottom-6 hidden max-w-63 rounded-16 bg-brand-night/95 p-4 text-body-3 text-fg-muted xl:block">
          {t('office.hint')}
        </p>
      </OfficeScene>

      <CreateAccessLinkDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        rooms={office.rooms}
        onCreate={onCreateLink}
      />
    </div>
  )
}
