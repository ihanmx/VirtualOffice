import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactNode } from 'react'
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
  /** Save the organization's settings; without it (mentors, students) the page is read-only. */
  onSave?: (values: PreferencesForm) => Promise<unknown>
  onDeleteOldData?: () => void
  /** Deleting old data is running. */
  deleting?: boolean
  /** Personal settings outside the organization form (e.g. your account's security). */
  children?: ReactNode
}

/** The whole Preferences page (header + save, policy, appearance & security, danger zone). */
export function PreferencesView({
  preferences,
  summary,
  onSave,
  onDeleteOldData,
  deleting,
  children,
}: PreferencesViewProps) {
  const { t } = useTranslation()
  const form = useForm<PreferencesForm>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: preferences,
  })

  const save = form.handleSubmit(async (values) => {
    if (!onSave) return
    try {
      await onSave(values)
      form.reset(values)
    } catch {
      // The failure is shown as a notice (app-wide mutation feedback); keep the edits.
    }
  })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('dashboard.nav.preferences')}
        subtitle={t('preferences.subtitle')}
        actions={
          onSave && (
            <Button
              size="md"
              className="px-4"
              type="submit"
              form="preferences"
              loading={form.formState.isSubmitting}
            >
              {t('preferences.save')}
            </Button>
          )
        }
      />

      <FormProvider {...form}>
        <form
          id="preferences"
          noValidate
          onSubmit={save}
          className="grid items-start gap-6 lg:grid-cols-2"
        >
          <fieldset disabled={!onSave} className="contents">
            <AttendancePolicyPanel />
            <AppearanceSecurityPanel summary={summary} />
          </fieldset>
        </form>
      </FormProvider>

      {children}

      {onDeleteOldData && <DangerZoneCard onDeleteOldData={onDeleteOldData} deleting={deleting} />}
    </div>
  )
}
