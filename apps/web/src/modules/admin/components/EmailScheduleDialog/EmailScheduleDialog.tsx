import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button, Select } from '@/shared/components/atoms'
import { Alert, FormField, Modal } from '@/shared/components/molecules'
import { useSaveEmailSchedule } from '../../hooks/useReport'
import {
  EMAIL_FREQUENCIES,
  emailScheduleSchema,
  type EmailScheduleForm,
} from '../../schema/emailSchedule.schema'
import { RecipientPicker } from '../RecipientPicker'

export interface EmailScheduleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** After the schedule is saved (the dialog closes). */
  onScheduled?: (schedule: { frequency: 'daily' | 'weekly'; emails: string[] }) => void
}

const DEFAULTS: EmailScheduleForm = { frequency: '', recipients: [] }

/** "Email schedule": send the daily or weekly summary to these addresses. */
export function EmailScheduleDialog({ open, onOpenChange, onScheduled }: EmailScheduleDialogProps) {
  const { t } = useTranslation()
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EmailScheduleForm>({
    resolver: zodResolver(emailScheduleSchema),
    defaultValues: DEFAULTS,
  })

  const error = (key: keyof EmailScheduleForm) => {
    const message = errors[key]?.message
    return message ? t(message) : undefined
  }

  const save = useSaveEmailSchedule()
  const close = () => {
    if (save.isPending) return
    reset(DEFAULTS)
    save.reset()
    onOpenChange(false)
  }

  const submit = handleSubmit((values) => {
    const schedule = {
      frequency: values.frequency as 'daily' | 'weekly',
      emails: values.recipients,
    }
    save.mutate(schedule, {
      onSuccess: () => {
        reset(DEFAULTS)
        save.reset()
        onOpenChange(false)
        onScheduled?.(schedule)
      },
    })
  })

  return (
    <Modal
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      title={t('admin.reports.email.title')}
      description={t('admin.reports.email.description')}
      footer={
        <>
          <Button
            variant="neutral"
            size="md"
            className="border-line-strong px-4"
            disabled={save.isPending}
            onClick={close}
          >
            {t('common.close')}
          </Button>
          <Button
            size="md"
            className="px-4"
            type="submit"
            form="email-schedule"
            loading={save.isPending}
          >
            {t(save.isPending ? 'admin.reports.email.submitting' : 'admin.reports.email.submit')}
          </Button>
        </>
      }
    >
      <form id="email-schedule" noValidate onSubmit={submit} className="flex flex-col gap-6">
        {save.isError && (
          <Alert tone="error">
            {t('admin.reports.email.failed')} {save.error.message}
          </Alert>
        )}
        <FormField
          id="email-frequency"
          label={t('admin.reports.email.frequency')}
          error={error('frequency')}
        >
          <Controller
            control={control}
            name="frequency"
            render={({ field }) => (
              <Select
                id="email-frequency"
                placeholder={t('admin.reports.email.frequency')}
                aria-invalid={!!errors.frequency}
                value={field.value}
                onValueChange={field.onChange}
                options={EMAIL_FREQUENCIES.map((value) => ({
                  value,
                  label: t(`admin.reports.periods.${value}`),
                }))}
              />
            )}
          />
        </FormField>
        <FormField
          id="email-recipients"
          label={t('admin.reports.email.recipients')}
          hint={t('admin.reports.email.recipientsHint')}
          error={error('recipients')}
        >
          <Controller
            control={control}
            name="recipients"
            render={({ field }) => (
              <RecipientPicker
                id="email-recipients"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                invalid={!!errors.recipients}
              />
            )}
          />
        </FormField>
      </form>
    </Modal>
  )
}
