import { useMemo } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Input, Select } from '@/shared/components/atoms'
import { FormField, Panel } from '@/shared/components/molecules'
import { timeZoneOptions } from '@/shared/utils/timeZone'
import type { PreferencesForm } from '../../schema/preferences.schema'
import { PreferenceSwitch } from '../PreferenceSwitch'

const NUMBER_FIELDS = ['gracePeriod', 'heartbeat'] as const

/** Attendance policy: time zone, grace period, heartbeat, minimum attendance and rule switches. */
export function AttendancePolicyPanel() {
  const { t } = useTranslation()
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<PreferencesForm>()
  const zones = useMemo(() => timeZoneOptions(), [])

  const error = (key: keyof PreferencesForm) => {
    const message = errors[key]?.message
    return message ? t(message) : undefined
  }

  return (
    <Panel
      title={<span className="text-body-1">{t('admin.preferences.attendancePolicy')}</span>}
      className="border-line-strong"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="pref-timeZone"
          label={t('admin.preferences.timeZone')}
          error={error('timeZone')}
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
        {NUMBER_FIELDS.map((name) => (
          <FormField
            key={name}
            id={`pref-${name}`}
            label={t(`admin.preferences.${name}`)}
            error={error(name)}
          >
            <Input
              id={`pref-${name}`}
              type="number"
              inputMode="numeric"
              aria-invalid={!!errors[name]}
              {...register(name, { valueAsNumber: true })}
            />
          </FormField>
        ))}
        <FormField
          id="pref-minAttendance"
          label={t('admin.preferences.minAttendance')}
          error={error('minAttendance')}
        >
          <div className="relative">
            <Input
              id="pref-minAttendance"
              type="number"
              inputMode="numeric"
              className="pe-10"
              aria-invalid={!!errors.minAttendance}
              {...register('minAttendance', { valueAsNumber: true })}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 end-4 flex items-center text-fg-slate"
            >
              %
            </span>
          </div>
        </FormField>
      </div>

      <ul className="mt-4 border-t border-line-subtle">
        <PreferenceSwitch
          name="trackIdle"
          label={t('admin.preferences.trackIdle')}
          description={t('admin.preferences.trackIdleHint')}
        />
        <PreferenceSwitch
          name="allowBreaks"
          label={t('admin.preferences.allowBreaks')}
          description={t('admin.preferences.allowBreaksHint')}
        />
        <PreferenceSwitch
          name="latenessAlerts"
          label={t('admin.preferences.latenessAlerts')}
          className="border-b-0 pb-0"
        />
      </ul>
    </Panel>
  )
}
