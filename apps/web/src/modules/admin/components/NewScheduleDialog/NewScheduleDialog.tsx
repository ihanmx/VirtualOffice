import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button, Checkbox, Input, Select } from '@/shared/components/atoms'
import { FormField, Modal, NumberStepper } from '@/shared/components/molecules'
import { WEEK_FROM_SATURDAY, weekdayShort } from '@/shared/utils/dates'
import {
  GRACE_LIMITS,
  SCHEDULE_TARGETS,
  scheduleSchema,
  type ScheduleForm,
} from '../../schema/schedule.schema'
import { ORGANIZATION_TIMEZONE, TIMEZONES } from '../../utils/schedules.mock'

export interface NewScheduleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (values: ScheduleForm) => void
}

const DEFAULTS: ScheduleForm = {
  target: '',
  start: '18:00',
  end: '22:00',
  graceMin: 10,
  timezone: ORGANIZATION_TIMEZONE,
  days: [],
}

/** "New schedule" dialog — repeats every week until changed (UI only). */
export function NewScheduleDialog({ open, onOpenChange, onCreate }: NewScheduleDialogProps) {
  const { t, i18n } = useTranslation()
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ScheduleForm>({ resolver: zodResolver(scheduleSchema), defaultValues: DEFAULTS })

  const error = (key: keyof ScheduleForm) => {
    const message = errors[key]?.message
    return message ? t(message) : undefined
  }

  const close = () => {
    reset(DEFAULTS)
    onOpenChange(false)
  }

  const submit = handleSubmit((values) => {
    onCreate(values)
    close()
  })

  return (
    <Modal
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      title={t('admin.schedules.new')}
      description={t('admin.schedules.dialogDescription')}
      footer={
        <>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={close}>
            {t('common.cancel')}
          </Button>
          <Button size="md" className="px-4" type="submit" form="new-schedule">
            {t('admin.schedules.create')}
          </Button>
        </>
      }
    >
      <form id="new-schedule" noValidate onSubmit={submit} className="flex flex-col gap-4">
        <FormField id="schedule-target" label={t('admin.schedules.target')} error={error('target')}>
          <Controller
            control={control}
            name="target"
            render={({ field }) => (
              <Select
                id="schedule-target"
                placeholder={t('admin.schedules.target')}
                aria-invalid={!!errors.target}
                value={field.value}
                onValueChange={field.onChange}
                options={SCHEDULE_TARGETS.map((target) => ({
                  value: target,
                  label: t(`admin.schedules.targets.${target}`),
                }))}
              />
            )}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="schedule-start" label={t('admin.schedules.start')} error={error('start')}>
            <Input
              id="schedule-start"
              type="time"
              aria-invalid={!!errors.start}
              {...register('start')}
            />
          </FormField>
          <FormField id="schedule-end" label={t('admin.schedules.end')} error={error('end')}>
            <Input id="schedule-end" type="time" aria-invalid={!!errors.end} {...register('end')} />
          </FormField>
          <FormField id="schedule-grace" label={t('admin.schedules.grace')}>
            <Controller
              control={control}
              name="graceMin"
              render={({ field }) => (
                <NumberStepper
                  id="schedule-grace"
                  value={field.value}
                  onChange={field.onChange}
                  min={GRACE_LIMITS.min}
                  max={GRACE_LIMITS.max}
                  step={GRACE_LIMITS.step}
                  decreaseLabel={t('admin.schedules.lessGrace')}
                  increaseLabel={t('admin.schedules.moreGrace')}
                />
              )}
            />
          </FormField>
          <FormField
            id="schedule-timezone"
            label={t('admin.schedules.timezone')}
            error={error('timezone')}
          >
            <Controller
              control={control}
              name="timezone"
              render={({ field }) => (
                <Select
                  id="schedule-timezone"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={TIMEZONES.map((zone) => ({ value: zone, label: zone }))}
                />
              )}
            />
          </FormField>
        </div>

        <fieldset>
          <legend className="text-label-2 font-semibold text-fg-default">
            {t('admin.schedules.days')}
          </legend>
          <Controller
            control={control}
            name="days"
            render={({ field }) => (
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3">
                {WEEK_FROM_SATURDAY.map((day) => (
                  <Checkbox
                    key={day}
                    id={`schedule-day-${day}`}
                    label={weekdayShort(day, i18n.language)}
                    checked={field.value.includes(day)}
                    onCheckedChange={(checked) =>
                      field.onChange(
                        checked ? [...field.value, day] : field.value.filter((d) => d !== day),
                      )
                    }
                  />
                ))}
              </div>
            )}
          />
          {errors.days && (
            <p role="alert" className="mt-2 text-body-4 text-fg-error">
              {t(errors.days.message ?? '')}
            </p>
          )}
        </fieldset>
      </form>
    </Modal>
  )
}
