import { zodResolver } from '@hookform/resolvers/zod'
import { parseISO } from 'date-fns'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button, Select, Textarea } from '@/shared/components/atoms'
import { FormField, Modal } from '@/shared/components/molecules'
import type { AttendedSession } from '@/shared/types/attendance'
import { reviewRequestSchema, type ReviewRequestForm } from '../../schema/reviewRequest.schema'

export interface RequestReviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Sessions the student can ask about. */
  sessions: AttendedSession[]
  onSubmit: (values: ReviewRequestForm) => void
}

/** "Request review": pick a session and give a reason; it goes to the admin. */
export function RequestReviewDialog({
  open,
  onOpenChange,
  sessions,
  onSubmit,
}: RequestReviewDialogProps) {
  const { t, i18n } = useTranslation()
  const day = new Intl.DateTimeFormat(i18n.language, { month: 'short', day: 'numeric' })
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReviewRequestForm>({
    resolver: zodResolver(reviewRequestSchema),
    defaultValues: { sessionId: '', reason: '' },
  })

  const close = (next: boolean) => {
    if (!next) reset()
    onOpenChange(next)
  }

  const submit = handleSubmit((values) => {
    onSubmit(values)
    close(false)
  })

  const error = (message?: string) => (message ? t(message) : undefined)

  return (
    <Modal
      open={open}
      onOpenChange={close}
      title={t('student.attendance.requestDialog.title')}
      description={t('student.attendance.requestDialog.description')}
      footer={
        <>
          <Button
            variant="neutral"
            size="md"
            className="border-line-strong px-4"
            onClick={() => close(false)}
          >
            {t('common.cancel')}
          </Button>
          <Button size="md" className="px-4" type="submit" form="review-request">
            {t('student.attendance.requestDialog.send')}
          </Button>
        </>
      }
    >
      <form id="review-request" noValidate onSubmit={submit} className="flex flex-col gap-4">
        <FormField
          id="review-session"
          label={t('student.attendance.requestDialog.session')}
          error={error(errors.sessionId?.message)}
        >
          <Controller
            control={control}
            name="sessionId"
            render={({ field }) => (
              <Select
                id="review-session"
                aria-invalid={!!errors.sessionId}
                value={field.value}
                onValueChange={field.onChange}
                placeholder={t('student.attendance.requestDialog.sessionPlaceholder')}
                options={sessions.map((session) => ({
                  value: session.id,
                  label: `${session.title} · ${day.format(parseISO(session.date))}`,
                }))}
              />
            )}
          />
        </FormField>
        <FormField
          id="review-reason"
          label={t('attendance.correction.reason')}
          error={error(errors.reason?.message)}
        >
          <Textarea
            id="review-reason"
            rows={4}
            aria-invalid={!!errors.reason}
            {...register('reason')}
          />
        </FormField>
      </form>
    </Modal>
  )
}
