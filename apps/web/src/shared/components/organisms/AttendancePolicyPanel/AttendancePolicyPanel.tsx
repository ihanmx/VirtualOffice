import { useMemo } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { PreferencesForm } from '@/shared/schema/preferences.schema'
import { timeZoneOptions } from '@/shared/utils/timeZone'
import { Select } from '../../atoms'
import { FormField, Panel, PreferenceNumber, PreferenceSwitch } from '../../molecules'

/** Attendance policy: time zone, grace period, heartbeat, minimum attendance and rule switches. */
export function AttendancePolicyPanel() {
  const { t } = useTranslation()
  const {
    control,
    formState: { errors },
  } = useFormContext<PreferencesForm>()
  const zones = useMemo(() => timeZoneOptions(), [])

  return (
    <Panel
      title={<span className="text-body-1">{t('preferences.attendancePolicy')}</span>}
      className="border-line-strong"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="pref-timeZone"
          label={t('preferences.timeZone')}
          error={errors.timeZone?.message && t(errors.timeZone.message)}
        >
          <Controller
            control={control}
            name="timeZone"
            render={({ field }) => (
              <Select
                id="pref-timeZone"
                aria-invalid={!!errors.timeZone}
                value={field.value}
                onValueChange={field.onChange}
                options={zones}
              />
            )}
          />
        </FormField>
        <PreferenceNumber name="gracePeriod" label={t('preferences.gracePeriod')} />
        <PreferenceNumber name="heartbeat" label={t('preferences.heartbeat')} />
        <PreferenceNumber name="minAttendance" label={t('preferences.minAttendance')} unit="%" />
      </div>

      <ul className="mt-4 border-t border-line-subtle">
        <PreferenceSwitch
          name="trackIdle"
          label={t('preferences.trackIdle')}
          description={t('preferences.trackIdleHint')}
        />
        <PreferenceSwitch
          name="allowBreaks"
          label={t('preferences.allowBreaks')}
          description={t('preferences.allowBreaksHint')}
        />
        <PreferenceSwitch
          name="latenessAlerts"
          label={t('preferences.latenessAlerts')}
          className="border-b-0 pb-0"
        />
      </ul>
    </Panel>
  )
}
