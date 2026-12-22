import { zodResolver } from '@hookform/resolvers/zod'
import { useState, type ReactNode } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  preferencesSchema,
  RETENTION_FIELDS,
  shorterRetention,
  type PreferencesForm,
} from '@/shared/schema/preferences.schema'
import { Button } from '../../atoms'
import { ConfirmDialog, PageHeader } from '../../molecules'
import {
  AppearanceSecurityPanel,
  type AppearanceSecurityPanelProps,
} from '../AppearanceSecurityPanel'
import { AttendancePolicyPanel } from '../AttendancePolicyPanel'
import { DangerZoneCard } from '../DangerZoneCard'
import { OrganizationDataPanel } from '../OrganizationDataPanel'

export interface PreferencesViewProps {
  /** The organization's saved preferences (form defaults). */
  preferences: PreferencesForm
  summary: AppearanceSecurityPanelProps['summary']
  /** The plan includes AI transcripts. */
  aiTranscriptsAvailable?: boolean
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
  aiTranscriptsAvailable = false,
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

  /** Valid changes with serious effects, waiting for a yes. */
  const [confirming, setConfirming] = useState<PreferencesForm | null>(null)
  const [saving, setSaving] = useState(false)

  const save = async (values: PreferencesForm) => {
    if (!onSave) return
    setSaving(true)
    try {
      await onSave(values)
      form.reset(values)
    } catch {
      // The failure is shown as a notice (app-wide mutation feedback); keep the edits.
    } finally {
      setSaving(false)
    }
  }

  const warningsFor = (values: PreferencesForm) => [
    ...shorterRetention(preferences, values).map(({ name, days }) =>
      t(`preferences.confirmSave.${name}`, { count: days }),
    ),
    ...(values.twoFactorRequired && !preferences.twoFactorRequired
      ? [t('preferences.confirmSave.twoFactorRequired')]
      : []),
  ]

  const submit = form.handleSubmit(async (values) => {
    // A period can be changed but not removed: the API has no value for "not set".
    const emptied = RETENTION_FIELDS.find(
      (name) => values[name] === null && preferences[name] !== null,
    )
    if (emptied) {
      form.setError(emptied, { message: `preferences.errors.${emptied}` }, { shouldFocus: true })
      return
    }
    if (warningsFor(values).length) setConfirming(values)
    else await save(values)
  })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('dashboard.nav.preferences')}
        subtitle={t('preferences.subtitle')}
        actions={
          onSave && (
            <Button size="md" className="px-4" type="submit" form="preferences" loading={saving}>
              {t('preferences.save')}
            </Button>
          )
        }
      />

      <FormProvider {...form}>
        <form
          id="preferences"
          noValidate
          onSubmit={submit}
          className="grid items-start gap-6 lg:grid-cols-2"
        >
          <fieldset disabled={!onSave} className="contents">
            <AttendancePolicyPanel />
            <AppearanceSecurityPanel summary={summary} />
            {onSave && <OrganizationDataPanel aiTranscriptsAvailable={aiTranscriptsAvailable} />}
          </fieldset>
        </form>
      </FormProvider>

      {children}

      {onDeleteOldData && <DangerZoneCard onDeleteOldData={onDeleteOldData} deleting={deleting} />}

      <ConfirmDialog
        open={!!confirming}
        onOpenChange={(open) => !open && setConfirming(null)}
        tone="danger"
        title={t('preferences.confirmSave.title')}
        confirmLabel={t('preferences.save')}
        onConfirm={() => confirming && void save(confirming)}
      >
        <ul className="flex list-disc flex-col gap-2 ps-5 text-body-2 text-fg-slate">
          {confirming && warningsFor(confirming).map((warning) => <li key={warning}>{warning}</li>)}
        </ul>
      </ConfirmDialog>
    </div>
  )
}
