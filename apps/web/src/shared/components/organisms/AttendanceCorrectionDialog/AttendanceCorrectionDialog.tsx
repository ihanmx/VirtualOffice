import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  attendanceCorrectionSchema,
  type AttendanceCorrectionForm,
} from '@/shared/schema/attendanceCorrection.schema'
import {
  ATTENDANCE_STATUSES,
  attendanceLabelKey,
  type AttendanceStatus,
} from '@/shared/utils/attendance'
import { Button, Select, Textarea } from '../../atoms'
import { FormField, Modal } from '../../molecules'

export interface AttendanceCorrectionDialogProps {
  /** Current status, preselected. */
  status: AttendanceStatus
  title: string
  description: string
  /** "Save" (admin applies it), "Send request" (mentor asks an admin). */
  submitLabel: string
  onClose: () => void
  onSubmit: (values: AttendanceCorrectionForm) => void
}

/** New status + required reason (audit-logged once the API exists). */
export function AttendanceCorrectionDialog({
  status,
  title,
  description,
  submitLabel,
  onClose,
  onSubmit,
}: AttendanceCorrectionDialogProps) {
  const { t } = useTranslation()
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AttendanceCorrectionForm>({
    resolver: zodResolver(attendanceCorrectionSchema),
    defaultValues: { status, reason: '' },
  })

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={title}
      description={description}
      footer={
        <>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button size="md" className="px-4" type="submit" form="attendance-correction">
            {submitLabel}
          </Button>
        </>
      }
    >
      <form
        id="attendance-correction"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
      >
        <FormField id="correction-status" label={t('attendance.columns.status')}>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select
                id="correction-status"
                value={field.value}
                onValueChange={field.onChange}
                options={ATTENDANCE_STATUSES.map((value) => ({
                  value,
                  label: t(attendanceLabelKey(value)),
                }))}
              />
            )}
          />
        </FormField>
        <FormField
          id="correction-reason"
          label={t('attendance.correction.reason')}
          error={errors.reason?.message && t(errors.reason.message)}
        >
          <Textarea
            id="correction-reason"
            rows={4}
            aria-invalid={!!errors.reason}
            {...register('reason')}
          />
        </FormField>
      </form>
    </Modal>
  )
}
