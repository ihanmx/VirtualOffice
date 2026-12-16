import { RotateCcw, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button } from '@/shared/components/atoms'
import { OfficeScene } from '@/shared/components/organisms'
import { CallControls } from '../components/CallControls'
import { CallTiles } from '../components/CallTiles'
import { CreateAccessLinkDialog } from '../components/CreateAccessLinkDialog'
import { OnlinePanel } from '../components/OnlinePanel'
import { adminMock } from '../utils/admin.mock'

/**
 * Virtual office — source: docs/ui/02-admin-dashboard/Virtual office(-1).png.
 * UI only: the scene is the office render until the PixiJS world (Sprint 5), and the call
 * tiles/controls are placeholders until LiveKit (Sprint 6).
 */
export function VirtualOfficePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [inviteOpen, setInviteOpen] = useState(false)
  const { office } = adminMock

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-h4 font-bold text-fg-default lg:text-h3">{t('admin.nav.office')}</h2>
          <p className="mt-2 text-body-1 text-fg-slate">
            {t('admin.office.subtitle', { name: office.name })}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="neutral" className="border-line-strong px-4 text-fg-slate">
            <RotateCcw aria-hidden="true" />
            {t('admin.office.resetView')}
          </Button>
          <Button className="px-4" onClick={() => setInviteOpen(true)}>
            <UserPlus aria-hidden="true" />
            {t('admin.office.invite')}
          </Button>
        </div>
      </div>

      <OfficeScene alt={t('home.hero.illustrationAlt')} className="rounded-24 shadow-none">
        <OnlinePanel
          members={office.online}
          total={office.onlineCount}
          className="absolute start-6 top-6 hidden w-57 md:block"
        />

        <p className="absolute end-6 top-9 rounded-12 bg-brand-night/95 px-3 py-2 text-fg-inverse">
          <span className="block text-body-4 text-fg-muted">{t('admin.office.youAreIn')}</span>
          <span className="block text-h6">{office.currentRoom}</span>
        </p>

        <div className="absolute inset-x-0 bottom-4 flex flex-col items-center gap-3 sm:bottom-6">
          <CallTiles participants={office.call} />
          <CallControls onLeave={() => void navigate(paths.admin.overview)} />
        </div>

        <p className="absolute end-6 bottom-6 hidden max-w-63 rounded-16 bg-brand-night/95 p-4 text-body-3 text-fg-muted xl:block">
          {t('admin.office.hint')}
        </p>
      </OfficeScene>

      <CreateAccessLinkDialog open={inviteOpen} onOpenChange={setInviteOpen} />
    </div>
  )
}
