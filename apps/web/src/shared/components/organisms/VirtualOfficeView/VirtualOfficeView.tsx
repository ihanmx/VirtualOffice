import { LocateFixed, Maximize, Minimize, RotateCcw, UserPlus, ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { AccessLinkValues } from '@/shared/schema/accessLink.schema'
import type { OfficeSnapshot } from '@/shared/types/office'
import { Button, Select, Tooltip } from '../../atoms'
import {
  callButtonClass,
  CallControls,
  CallTiles,
  OnlinePanel,
  PageHeader,
  type CallControlsProps,
} from '../../molecules'
import { CreateAccessLinkDialog } from '../CreateAccessLinkDialog'
import { OfficeScene } from '../OfficeScene'
import { cn } from '@/shared/utils/cn'

/**
 * Full screen for the office: the stage covers the whole page (fixed) and the browser goes full
 * screen when it can. Pop-ups (host controls, full-size video) still show, as they open in <body>.
 * Esc or the button leaves it.
 */
function useOfficeFullScreen() {
  const [full, setFull] = useState(false)
  useEffect(() => {
    if (!full) return
    const onChange = () => !document.fullscreenElement && setFull(false)
    const onKey = (event: KeyboardEvent) =>
      event.key === 'Escape' && !document.fullscreenElement && setFull(false)
    document.addEventListener('fullscreenchange', onChange)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      window.removeEventListener('keydown', onKey)
    }
  }, [full])
  const toggle = () => {
    if (full) {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
      setFull(false)
      return
    }
    setFull(true)
    void document.documentElement.requestFullscreen?.().catch(() => undefined)
  }
  return { full, toggle }
}

/** Zoom, recentre and full screen, on the edge of the live office. */
function MapControls({
  onZoom,
  onResetView,
  full,
  onToggleFull,
}: {
  onZoom?: (factor: number) => void
  onResetView?: () => void
  full: boolean
  onToggleFull: () => void
}) {
  const { t } = useTranslation()
  const button = (label: string, icon: ReactNode, onClick?: () => void) => (
    <Tooltip content={label} side="left">
      <button
        type="button"
        aria-label={label}
        disabled={!onClick}
        onClick={onClick}
        className={cn(callButtonClass, 'bg-brand-night')}
      >
        {icon}
      </button>
    </Tooltip>
  )
  return (
    <div
      role="toolbar"
      aria-orientation="vertical"
      aria-label={t('office.map.label')}
      className="absolute end-4 top-1/2 flex -translate-y-1/2 flex-col gap-2 rounded-16 border border-line-strong/40 bg-brand-night p-1.5 shadow-xl sm:end-6"
    >
      {button(
        t('office.map.zoomIn'),
        <ZoomIn aria-hidden="true" className="size-5" />,
        onZoom && (() => onZoom(1.25)),
      )}
      {button(
        t('office.map.zoomOut'),
        <ZoomOut aria-hidden="true" className="size-5" />,
        onZoom && (() => onZoom(0.8)),
      )}
      {button(
        t('office.resetView'),
        <LocateFixed aria-hidden="true" className="size-5" />,
        onResetView,
      )}
      {button(
        full ? t('office.map.exitFullScreen') : t('office.map.fullScreen'),
        full ? (
          <Minimize aria-hidden="true" className="size-5" />
        ) : (
          <Maximize aria-hidden="true" className="size-5" />
        ),
        onToggleFull,
      )}
    </div>
  )
}

/** The live canvas with the overlays on top, or the office picture when there is no live world. */
function OfficeStage({
  scene,
  alt,
  full,
  children,
}: {
  scene?: ReactNode
  alt: string
  full: boolean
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
    <div
      className={cn(
        'relative overflow-hidden bg-brand-night',
        full ? 'fixed inset-0 z-40 h-dvh' : 'h-[min(44rem,75vh)] min-h-96 rounded-24',
      )}
    >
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
  /** Between the header and the office, e.g. a room you could not be taken to. */
  notice?: ReactNode
  /** The live 2D office (canvas). Without it, the office picture is shown. */
  scene?: ReactNode
  /** "Reset view": recentre the live office. */
  onResetView?: () => void
  /** Zoom buttons on the live office: > 1 zooms in, < 1 out. */
  onZoom?: (factor: number) => void
  /** Live call state and actions (media session); without it the toolbar is local only. */
  callControls?: Omit<CallControlsProps, 'onLeave'>
  /** At the end of the call toolbar, over the office: host controls (admins, mentors). */
  hostControls?: ReactNode
  /** Below the office: e.g. guests waiting to be let in, the room chat. */
  aside?: ReactNode
  /** Which office to be in; the picker shows when there is more than one. */
  officePicker?: {
    offices: { id: string; name: string }[]
    value: string
    onChange: (id: string) => void
  }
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
  notice,
  scene,
  onResetView,
  onZoom,
  callControls,
  hostControls,
  aside,
  officePicker,
}: VirtualOfficeViewProps) {
  const { t } = useTranslation()
  const [inviteOpen, setInviteOpen] = useState(false)
  const fullScreen = useOfficeFullScreen()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        className="items-center"
        title={t('dashboard.nav.office')}
        subtitle={t('office.subtitle', { name: office.name })}
        actions={
          <>
            {officePicker && officePicker.offices.length > 1 && (
              <Select
                aria-label={t('office.switch')}
                className="w-auto min-w-44"
                value={officePicker.value}
                onValueChange={officePicker.onChange}
                options={officePicker.offices.map((item) => ({
                  value: item.id,
                  label: item.name,
                }))}
              />
            )}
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

      {notice}

      <OfficeStage scene={scene} alt={t('home.hero.illustrationAlt')} full={fullScreen.full}>
        <OnlinePanel
          members={office.online}
          total={office.onlineCount}
          className="absolute start-6 top-6 hidden w-57 md:block"
        />

        {scene && (
          <MapControls
            onZoom={onZoom}
            onResetView={onResetView}
            full={fullScreen.full}
            onToggleFull={fullScreen.toggle}
          />
        )}

        <p className="absolute end-6 top-6 rounded-12 bg-brand-night/95 px-3 py-2 text-fg-inverse">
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
