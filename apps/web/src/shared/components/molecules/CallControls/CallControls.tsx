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
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Tooltip } from '@/shared/components/atoms'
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
}

const INITIAL: Record<CallControl, boolean> = {
  camera: false,
  hand: false,
  screen: false,
  record: false,
  mic: false,
}

/** Call toolbar (Radix Toggle + Tooltip): leave, camera, raise hand, screen share, record, mic. */
export function CallControls({ onLeave, state, onToggle, disabled }: CallControlsProps) {
  const { t } = useTranslation()
  const [local, setLocal] = useState(INITIAL)
  const current = { ...local, ...state }

  return (
    <div
      role="toolbar"
      aria-label={t('office.controls.label')}
      className="flex items-center gap-2 rounded-16 border border-line-strong/40 bg-brand-night p-2"
    >
      <Button variant="danger" size="md" className="px-4" onClick={onLeave}>
        <LogOut aria-hidden="true" className="rtl:rotate-180" />
        {t('office.controls.leave')}
      </Button>
      {CONTROLS.map(({ key, on, off, danger }) => {
        const pressed = current[key]
        const Icon = !pressed && off ? off : on
        const label = t(`office.controls.${key}`)
        return (
          <Tooltip key={key} content={label}>
            <Toggle.Root
              pressed={pressed}
              disabled={disabled?.[key]}
              onPressedChange={(value) => {
                setLocal((previous) => ({ ...previous, [key]: value }))
                onToggle?.(key, value)
              }}
              aria-label={label}
              className={cn(
                'flex size-10 cursor-pointer items-center justify-center rounded-8 border border-line-strong/40 text-white transition-colors hover:bg-night-card disabled:cursor-not-allowed disabled:opacity-40',
                danger && 'aria-pressed:border-error aria-pressed:bg-error',
              )}
            >
              <Icon aria-hidden="true" className="size-5" />
            </Toggle.Root>
          </Tooltip>
        )
      })}
    </div>
  )
}
