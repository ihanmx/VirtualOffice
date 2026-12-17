import { zodResolver } from '@hookform/resolvers/zod'
import { FormProvider, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { preferencesSchema, type PreferencesForm } from '@/shared/schema/preferences.schema'
import { Button } from '../../atoms'
import { PageHeader } from '../../molecules'
import {
  AppearanceSecurityPanel,
  type AppearanceSecurityPanelProps,
} from '../AppearanceSecurityPanel'
import { AttendancePolicyPanel } from '../AttendancePolicyPanel'
import { DangerZoneCard } from '../DangerZoneCard'

export interface PreferencesViewProps {
  /** The organization's saved preferences (form defaults). */
  preferences: PreferencesForm
  summary: AppearanceSecurityPanelProps['summary']
}

/** The whole Preferences page (header + save, policy, appearance & security, danger zone). */
export function PreferencesView({ preferences, summary }: PreferencesViewProps) {
  const { t } = useTranslation()
  const form = useForm<PreferencesForm>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: preferences,
  })

  const save = form.handleSubmit((values) => {
    // TODO(api): PUT /org/preferences; the change is written to the audit log.
    form.reset(values)
  })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('dashboard.nav.preferences')}
        subtitle={t('preferences.subtitle')}
        actions={
          <Button size="md" className="px-4 text-body-1" type="submit" form="preferences">
            {t('preferences.save')}
          </Button>
        }
      />

      <FormProvider {...form}>
        <form
          id="preferences"
          noValidate
          onSubmit={save}
          className="grid items-start gap-6 lg:grid-cols-2"
        >
          <AttendancePolicyPanel />
          <AppearanceSecurityPanel summary={summary} />
        </form>
      </FormProvider>

      <DangerZoneCard
        // TODO(api): delete attendance records older than one year (audit-logged).
        onDeleteOldData={() => undefined}
      />
    </div>
  )
}
