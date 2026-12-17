import { parse } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { Panel, SwitchRow } from '@/shared/components/molecules'
import { useTheme } from '@/shared/hooks/useTheme'
import { PreferenceSwitch } from '../PreferenceSwitch'

export interface AppearanceSecurityPanelProps {
  /** Daily email summary: send time ("HH:mm") and recipient count. */
  summary: { time: string; recipients: number }
}

/** Any fixed day: only the time of day is shown. */
const TIME_ONLY_DAY = new Date(2000, 0, 1)

/**
 * Appearance & security. Dark mode and Arabic apply at once on this device (personal settings);
 * consent notice and daily summary are organization settings saved with the form.
 */
export function AppearanceSecurityPanel({ summary }: AppearanceSecurityPanelProps) {
  const { t, i18n } = useTranslation()
  const { resolvedTheme, setTheme } = useTheme()
  const sendAt = new Intl.DateTimeFormat(i18n.language, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(parse(summary.time, 'HH:mm', TIME_ONLY_DAY))

  return (
    <Panel
      title={<span className="text-body-1">{t('admin.preferences.appearanceSecurity')}</span>}
      className="border-line-strong"
    >
      <ul className="border-t border-line-subtle">
        <SwitchRow
          id="pref-darkMode"
          label={t('admin.preferences.darkMode')}
          checked={resolvedTheme === 'dark'}
          onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
        />
        <SwitchRow
          id="pref-arabic"
          label={t('admin.preferences.arabic')}
          checked={i18n.language === 'ar'}
          onCheckedChange={(checked) => void i18n.changeLanguage(checked ? 'ar' : 'en')}
        />
        <PreferenceSwitch
          name="recordingConsent"
          label={t('admin.preferences.recordingConsent')}
          description={t('admin.preferences.recordingConsentHint')}
        />
        <PreferenceSwitch
          name="dailySummary"
          label={t('admin.preferences.dailySummary')}
          description={t('admin.preferences.dailySummaryHint', {
            time: sendAt,
            count: summary.recipients,
          })}
        />
        {/* TODO(auth): enable once two-step verification ships. */}
        <SwitchRow
          id="pref-twoStep"
          label={t('admin.preferences.twoStep')}
          description={t('admin.preferences.soon')}
          checked={false}
          onCheckedChange={() => undefined}
          disabled
          className="border-b-0 pb-0"
        />
      </ul>
    </Panel>
  )
}
