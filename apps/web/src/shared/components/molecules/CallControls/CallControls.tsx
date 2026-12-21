import {
  CircleDot,
  Hand,
  LogOut,
  Mic,
  MicOff,
  ScreenShare,
  Video,
  VideoOff,
  type LucideIcon,
} from 'lucide-react'
import { Toggle } from 'radix-ui'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Spinner, Tooltip } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'

export type CallControl = 'camera' | 'hand' | 'screen' | 'record' | 'mic'

const CONTROLS: { key: CallControl; on: LucideIcon; off?: LucideIcon; danger?: boolean }[] = [
  { key: 'camera', on: Video, off: VideoOff },
  { key: 'hand', on: Hand },
  { key: 'screen', on: ScreenShare },
  { key: 'record', on: CircleDot, danger: true },
  { key: 'mic', on: Mic, off: MicOff },
]

export interface CallControlsProps {
  onLeave: () => void
  /** Controlled state (from the media session); without it the toolbar keeps its own state. */
  state?: Partial<Record<CallControl, boolean>>
  onToggle?: (control: CallControl, on: boolean) => void
  /** Controls that can't be used now (no media connection, room rule…). */
  disabled?: Partial<Record<CallControl, boolean>>
  /** Controls whose request is still running (spinner). */
  pending?: Partial<Record<CallControl, boolean>>
  /** Extra buttons at the end of the bar (e.g. host controls). */
  children?: ReactNode
}

const INITIAL: Record<CallControl, boolean> = {
  camera: false,
  hand: false,
  screen: false,
  record: false,
  mic: false,
}

/** The look of a square toolbar button; `aria-pressed` / `data-state=open` = on. */
export const callButtonClass =
  'flex size-10 cursor-pointer items-center justify-center rounded-8 border border-line-strong/40 text-white transition-colors hover:bg-night-card disabled:cursor-not-allowed disabled:opacity-40 aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-brand-night data-[state=open]:border-white data-[state=open]:bg-white data-[state=open]:text-brand-night'

/** Call toolbar (Radix Toggle + Tooltip): leave, camera, raise hand, screen share, record, mic. */
export function CallControls({
  onLeave,
  state,
  onToggle,
  disabled,
  pending,
  children,
}: CallControlsProps) {
  const { t } = useTranslation()
  const [local, setLocal] = useState(INITIAL)
  const current = { ...local, ...state }

  return (
    <div
      role="toolbar"
      aria-label={t('office.controls.label')}
      className="flex items-center gap-2 rounded-16 border border-line-strong/40 bg-brand-night p-2 shadow-xl"
    >
      <Button variant="danger" size="md" className="px-4" onClick={onLeave}>
        <LogOut aria-hidden="true" className="rtl:rotate-180" />
        {t('office.controls.leave')}
      </Button>
      {CONTROLS.map(({ key, on, off, danger }) => {
        const pressed = current[key]
        const busy = !!pending?.[key]
        const Icon = !pressed && off ? off : on
        const label = t(`office.controls.${key}`)
        // A disabled button gets no hover: the wrapper carries the tooltip and says why.
        const hint =
          key === 'hand' && disabled?.hand
            ? t('office.controls.handRoomOnly')
            : key === 'hand' && pressed
              ? t('office.controls.lowerHand')
              : label
        return (
          <Tooltip key={key} content={hint}>
            <span className="inline-flex">
              <Toggle.Root
                pressed={pressed}
                disabled={disabled?.[key] || busy}
                aria-busy={busy || undefined}
                onPressedChange={(value) => {
                  setLocal((previous) => ({ ...previous, [key]: value }))
                  onToggle?.(key, value)
                }}
                aria-label={hint}
                className={cn(
                  callButtonClass,
                  danger &&
                    'aria-pressed:border-error aria-pressed:bg-error aria-pressed:text-white',
                  key === 'hand' &&
                    'aria-pressed:border-warning aria-pressed:bg-warning aria-pressed:text-brand-night',
                )}
              >
                {busy ? <Spinner size="sm" /> : <Icon aria-hidden="true" className="size-5" />}
              </Toggle.Root>
            </span>
          </Tooltip>
        )
      })}
      {children}
    </div>
  )
}
