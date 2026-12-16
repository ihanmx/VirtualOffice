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

type Control = 'camera' | 'hand' | 'screen' | 'record' | 'mic'

const CONTROLS: { key: Control; on: LucideIcon; off?: LucideIcon; danger?: boolean }[] = [
  { key: 'camera', on: Video, off: VideoOff },
  { key: 'hand', on: Hand },
  { key: 'screen', on: ScreenShare },
  { key: 'record', on: CircleDot, danger: true },
  { key: 'mic', on: Mic, off: MicOff },
]

/** Call toolbar (Radix Toggle + Tooltip). Local state only until LiveKit is connected. */
export function CallControls({ onLeave }: { onLeave: () => void }) {
  const { t } = useTranslation()
  const [state, setState] = useState<Record<Control, boolean>>({
    camera: true,
    hand: false,
    screen: false,
    record: true,
    mic: true,
  })

  return (
    <div
      role="toolbar"
      aria-label={t('admin.office.controls.label')}
      className="flex items-center gap-2 rounded-16 border border-line-strong/40 bg-brand-night p-2"
    >
      <Button variant="danger" size="md" className="px-4" onClick={onLeave}>
        <LogOut aria-hidden="true" className="rtl:rotate-180" />
        {t('admin.office.controls.leave')}
      </Button>
      {CONTROLS.map(({ key, on, off, danger }) => {
        const pressed = state[key]
        const Icon = !pressed && off ? off : on
        const label = t(`admin.office.controls.${key}`)
        return (
          <Tooltip key={key} content={label}>
            <Toggle.Root
              pressed={pressed}
              onPressedChange={(value) => setState((current) => ({ ...current, [key]: value }))}
              aria-label={label}
              className={cn(
                'flex size-10 cursor-pointer items-center justify-center rounded-8 border border-line-strong/40 text-white transition-colors hover:bg-night-card',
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
