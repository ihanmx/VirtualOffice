import { Video } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { StatusBadge, type StatusTone } from '@/shared/components/molecules'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { FeatureSplit } from '../FeatureSplit'

interface Recording {
  title: string
  meta: string
}

/** Status + upload progress (%) of each example row, in the same order as the locale items. */
const STATES: { tone: StatusTone; label: string; progress?: number }[] = [
  { tone: 'success', label: 'uploaded' },
  { tone: 'info', label: 'uploading', progress: 65 },
  { tone: 'warning', label: 'retrying', progress: 22 },
]

/** "Recordings land in your Google Drive" — static upload queue example (UI only). */
export function RecordingsSection() {
  const { t } = useTranslation()
  const points = useTranslatedList('home.recordings.points')
  const items = useTranslatedList<Recording>('home.recordings.items')

  return (
    <FeatureSplit
      className="bg-background"
      reverse
      title={t('home.recordings.title')}
      subtitle={t('home.recordings.subtitle')}
      points={points}
      panel="sky"
      visual={
        <ul className="flex flex-col gap-2.5">
          {items.map((item, index) => {
            const state = STATES[index] ?? STATES[0]!
            return (
              <li
                key={item.title}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-12 border border-line-soft bg-background p-3 sm:flex"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-8 bg-info-subtle text-fg-secondary">
                  <Video aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-3 text-fg-default">{item.title}</p>
                  <p className="text-body-3 text-fg-slate">{item.meta}</p>
                  {state.progress !== undefined && (
                    <div className="mt-1.5 h-1.5 w-[65%] overflow-hidden rounded-full bg-line-soft">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-action-primary to-action-secondary"
                        style={{ width: `${state.progress}%` }}
                      />
                    </div>
                  )}
                </div>
                <StatusBadge
                  tone={state.tone}
                  className="max-sm:col-start-2 max-sm:justify-self-start max-sm:bg-transparent max-sm:px-0"
                >
                  {t(`home.recordings.${state.label}`)}
                </StatusBadge>
              </li>
            )
          })}
        </ul>
      }
    />
  )
}
