import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button, Select, Textarea } from '@/shared/components/atoms'
import { FormField, Modal } from '@/shared/components/molecules'
import { ATTENDANCE_STATUSES, attendanceLabelKey } from '@/shared/utils/attendance'
import {
  adjustAttendanceSchema,
  type AdjustAttendanceForm,
} from '../../schema/adjustAttendance.schema'
import type { AttendanceRecord } from '../../types/admin.types'

export interface AdjustAttendanceDialogProps {
  record: AttendanceRecord
  onClose: () => void
  onSave: (values: AdjustAttendanceForm) => void
}

/** Correct a status with a required reason (audit-logged once the API exists). */
export function AdjustAttendanceDialog({ record, onClose, onSave }: AdjustAttendanceDialogProps) {
  const { t } = useTranslation()
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AdjustAttendanceForm>({
    resolver: zodResolver(adjustAttendanceSchema),
    defaultValues: { status: record.status, reason: '' },
  })

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={t('admin.attendance.adjustDialog.title', { name: record.name })}
      description={t('admin.attendance.adjustDialog.description')}
      footer={
        <>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button size="md" className="px-4" type="submit" form="adjust-attendance">
            {t('common.save')}
          </Button>
        </>
      }
    >
      <form
        id="adjust-attendance"
        noValidate
        onSubmit={handleSubmit(onSave)}
        className="flex flex-col gap-4"
      >
        <FormField id="adjust-status" label={t('admin.attendance.columns.status')}>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select
                id="adjust-status"
                value={field.value}
                onValueChange={field.onChange}
                options={ATTENDANCE_STATUSES.map((status) => ({
                  value: status,
                  label: t(attendanceLabelKey(status)),
                }))}
              />
            )}
          />
        </FormField>
        <FormField
          id="adjust-reason"
          label={t('admin.attendance.adjustDialog.reason')}
          error={errors.reason?.message && t(errors.reason.message)}
        >
          <Textarea
            id="adjust-reason"
            rows={4}
            aria-invalid={!!errors.reason}
            {...register('reason')}
          />
        </FormField>
      </form>
    </Modal>
  )
}
