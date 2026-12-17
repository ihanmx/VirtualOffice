import { zodResolver } from '@hookform/resolvers/zod'
import { FormProvider, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { PageHeader } from '@/shared/components/molecules'
import { AppearanceSecurityPanel } from '../components/AppearanceSecurityPanel'
import { AttendancePolicyPanel } from '../components/AttendancePolicyPanel'
import { DangerZoneCard } from '../components/DangerZoneCard'
import { preferencesSchema, type PreferencesForm } from '../schema/preferences.schema'
import { dailySummary, orgPreferences } from '../utils/preferences.mock'

/** Preferences — source: docs/ui/02-admin-dashboard/Setting.png (mock data). */
export function PreferencesPage() {
  const { t } = useTranslation()
  const form = useForm<PreferencesForm>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: orgPreferences,
  })

  const save = form.handleSubmit((values) => {
    // TODO(api): PUT /org/preferences; the change is written to the audit log.
    form.reset(values)
  })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('dashboard.nav.preferences')}
        subtitle={t('admin.preferences.subtitle')}
        actions={
          <Button size="md" className="px-4 text-body-1" type="submit" form="preferences">
            {t('admin.preferences.save')}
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
          <AppearanceSecurityPanel summary={dailySummary} />
        </form>
      </FormProvider>

      <DangerZoneCard
        // TODO(api): delete attendance records older than one year (audit-logged).
        onDeleteOldData={() => undefined}
      />
    </div>
  )
}
