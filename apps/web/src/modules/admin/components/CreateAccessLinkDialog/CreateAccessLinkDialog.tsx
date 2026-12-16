import { zodResolver } from '@hookform/resolvers/zod'
import { addDays } from 'date-fns'
import { Minus, Plus } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button, Select, Switch } from '@/shared/components/atoms'
import { DatePicker, FormField, Modal } from '@/shared/components/molecules'
import { useToday } from '@/shared/hooks/useToday'
import {
  ACCESS_LINK_TYPES,
  accessLinkSchema,
  PARTICIPANT_CAP,
  type AccessLinkForm,
} from '../../schema/accessLink.schema'
import { adminMock } from '../../utils/admin.mock'

const PERMISSIONS = ['hostApproval', 'microphone', 'camera', 'screenShare', 'chat'] as const

export interface CreateAccessLinkDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** "Create access link" dialog — UI only (the link is not created yet). */
export function CreateAccessLinkDialog({ open, onOpenChange }: CreateAccessLinkDialogProps) {
  const { t } = useTranslation()
  const today = useToday()
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AccessLinkForm>({
    resolver: zodResolver(accessLinkSchema),
    defaultValues: {
      type: '',
      room: '',
      expires: addDays(today, 7),
      participantCap: 20,
      hostApproval: true,
      microphone: true,
      camera: true,
      screenShare: true,
      chat: true,
    },
  })

  const error = (key: keyof AccessLinkForm) => {
    const message = errors[key]?.message
    return message ? t(message) : undefined
  }

  const close = () => {
    reset()
    onOpenChange(false)
  }

  // TODO(api): create the link when the backend is connected.
  const onSubmit = handleSubmit(close)

  return (
    <Modal
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      title={t('admin.office.link.title')}
      description={t('admin.office.link.description')}
      footer={
        <>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={close}>
            {t('common.cancel')}
          </Button>
          <Button size="md" className="px-4" type="submit" form="create-access-link">
            {t('admin.office.link.create')}
          </Button>
        </>
      }
    >
      <form id="create-access-link" onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid gap-6 sm:grid-cols-2">
          <FormField id="link-type" label={t('admin.office.link.type')} error={error('type')}>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select
                  id="link-type"
                  placeholder={t('admin.office.link.type')}
                  aria-invalid={!!errors.type}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={ACCESS_LINK_TYPES.map((type) => ({
                    value: type,
                    label: t(`admin.office.link.types.${type}`),
                  }))}
                />
              )}
            />
          </FormField>
          <FormField id="link-room" label={t('admin.office.link.room')} error={error('room')}>
            <Controller
              control={control}
              name="room"
              render={({ field }) => (
                <Select
                  id="link-room"
                  placeholder={t('admin.office.link.room')}
                  aria-invalid={!!errors.room}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={adminMock.office.rooms.map((room) => ({ value: room, label: room }))}
                />
              )}
            />
          </FormField>
          <FormField
            id="link-expires"
            label={t('admin.office.link.expires')}
            error={error('expires')}
          >
            <Controller
              control={control}
              name="expires"
              render={({ field }) => (
                <DatePicker
                  id="link-expires"
                  appearance="field"
                  label={t('admin.office.link.expires')}
                  value={field.value}
                  onChange={field.onChange}
                  minDate={today}
                />
              )}
            />
          </FormField>
          <FormField id="link-cap" label={t('admin.office.link.cap')}>
            <Controller
              control={control}
              name="participantCap"
              render={({ field }) => (
                <div className="flex h-12 items-center justify-center gap-6 rounded-12 border border-line-strong">
                  <button
                    type="button"
                    aria-label={t('admin.office.link.decrease')}
                    disabled={field.value <= PARTICIPANT_CAP.min}
                    onClick={() => field.onChange(field.value - 1)}
                    className="cursor-pointer rounded-8 p-1 text-fg-slate hover:text-fg-default disabled:opacity-40"
                  >
                    <Minus aria-hidden="true" className="size-5" />
                  </button>
                  <output
                    id="link-cap"
                    aria-live="polite"
                    className="min-w-8 text-center text-body-3"
                  >
                    {field.value}
                  </output>
                  <button
                    type="button"
                    aria-label={t('admin.office.link.increase')}
                    disabled={field.value >= PARTICIPANT_CAP.max}
                    onClick={() => field.onChange(field.value + 1)}
                    className="cursor-pointer rounded-8 p-1 text-fg-slate hover:text-fg-default disabled:opacity-40"
                  >
                    <Plus aria-hidden="true" className="size-5" />
                  </button>
                </div>
              )}
            />
          </FormField>
        </div>

        <ul className="flex flex-col">
          {PERMISSIONS.map((permission) => (
            <li
              key={permission}
              className="flex items-center justify-between border-b border-line-subtle py-5"
            >
              <label htmlFor={`link-${permission}`} className="text-body-2 text-fg-default">
                {t(`admin.office.link.permissions.${permission}`)}
              </label>
              <Controller
                control={control}
                name={permission}
                render={({ field }) => (
                  <Switch
                    id={`link-${permission}`}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </li>
          ))}
        </ul>
      </form>
    </Modal>
  )
}
