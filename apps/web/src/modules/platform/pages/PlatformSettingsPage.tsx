import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AsyncContent,
  ConfirmDialog,
  PageHeader,
  Panel,
  SwitchRow,
} from '@/shared/components/molecules'
import { usePlatformSettings } from '../hooks/usePlatformSettings'

/** Platform admin → settings of the whole platform. */
export function PlatformSettingsPage() {
  const { t } = useTranslation()
  const { settings, change } = usePlatformSettings()
  const [closing, setClosing] = useState(false)
  // While saving, the switch already shows what was chosen.
  const open = change.isPending
    ? change.variables.registration_open
    : settings.data?.registration_open

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('platform.nav.settings')} subtitle={t('platform.settings.subtitle')} />
      <AsyncContent
        isPending={settings.isPending}
        isError={settings.isError && !settings.data}
        onRetry={() => void settings.refetch()}
        loadingLabel={t('platform.settings.loading')}
        errorMessage={settings.error?.message ?? t('platform.settings.loadFailed')}
      >
        <Panel>
          <ul>
            <SwitchRow
              id="registration-open"
              label={t('platform.settings.registration')}
              description={t(
                open
                  ? 'platform.settings.registrationOpen'
                  : 'platform.settings.registrationClosed',
              )}
              checked={!!open}
              disabled={change.isPending}
              // Closing turns new customers away, so it asks first.
              onCheckedChange={(next) =>
                next ? change.mutate({ registration_open: true }) : setClosing(true)
              }
              className="border-b-0 py-0"
            />
          </ul>
        </Panel>
      </AsyncContent>
      <ConfirmDialog
        open={closing}
        onOpenChange={setClosing}
        tone="danger"
        title={t('platform.settings.close.title')}
        description={t('platform.settings.close.description')}
        confirmLabel={t('platform.settings.close.action')}
        onConfirm={() => change.mutate({ registration_open: false })}
      />
    </div>
  )
}
