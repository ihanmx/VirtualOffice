import { useTranslation } from 'react-i18next'
import { Panel, PreferenceNumber, PreferenceSwitch } from '../../molecules'

/** Organization data & sign-in rules (admins): how long data is kept, two-step sign-in, AI. */
export function OrganizationDataPanel({
  aiTranscriptsAvailable,
}: {
  /** The plan includes AI transcripts. */
  aiTranscriptsAvailable: boolean
}) {
  const { t } = useTranslation()
  return (
    <Panel
      title={<span className="text-body-1">{t('preferences.organizationData')}</span>}
      className="border-line-strong lg:col-span-2"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <PreferenceNumber
          name="recordingRetention"
          label={t('preferences.recordingRetention')}
          hint={t('preferences.recordingRetentionHint')}
          unit={t('preferences.days')}
        />
        <PreferenceNumber
          name="attendanceRetention"
          label={t('preferences.attendanceRetention')}
          hint={t('preferences.attendanceRetentionHint')}
          unit={t('preferences.days')}
        />
      </div>
      <ul className="mt-4 border-t border-line-subtle [&>li:last-child]:border-b-0 [&>li:last-child]:pb-0">
        <PreferenceSwitch
          name="twoFactorRequired"
          label={t('preferences.twoFactorRequired')}
          description={t('preferences.twoFactorRequiredHint')}
        />
        {aiTranscriptsAvailable && (
          <PreferenceSwitch
            name="aiTranscripts"
            label={t('preferences.aiTranscripts')}
            description={t('preferences.aiTranscriptsHint')}
          />
        )}
      </ul>
    </Panel>
  )
}
