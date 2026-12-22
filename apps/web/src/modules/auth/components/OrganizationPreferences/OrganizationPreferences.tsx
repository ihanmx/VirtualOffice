import { useTranslation } from 'react-i18next'
import { AsyncContent } from '@/shared/components/molecules'
import { PreferencesView } from '@/shared/components/organisms'
import { useOrganizationPreferences } from '../../hooks/useOrganizationPreferences'
import { AccountDataPanel } from '../AccountDataPanel'
import { AccountSecurityPanel } from '../AccountSecurityPanel'

/** The Preferences page for every role: admins edit and save, others read. */
export function OrganizationPreferences() {
  const { t } = useTranslation()
  const { details, preferences, aiTranscriptsAvailable, summary, canEdit, save, deleteOldData } =
    useOrganizationPreferences()

  return (
    <AsyncContent
      isPending={details.isPending}
      isError={details.isError}
      onRetry={() => void details.refetch()}
      loadingLabel={t('preferences.loading')}
      skeleton="dashboard"
      errorMessage={details.error?.message ?? t('preferences.loadFailed')}
    >
      {preferences && (
        <PreferencesView
          // New defaults once the saved settings (or the daily summary) arrive.
          key={JSON.stringify(preferences)}
          preferences={preferences}
          summary={summary}
          aiTranscriptsAvailable={aiTranscriptsAvailable}
          onSave={canEdit ? save.mutateAsync : undefined}
          onDeleteOldData={canEdit ? () => deleteOldData.mutate() : undefined}
          deleting={deleteOldData.isPending}
        >
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <AccountSecurityPanel />
            <AccountDataPanel />
          </div>
        </PreferencesView>
      )}
    </AsyncContent>
  )
}
