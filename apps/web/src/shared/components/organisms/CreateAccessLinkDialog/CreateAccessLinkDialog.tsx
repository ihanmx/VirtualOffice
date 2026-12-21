import { zodResolver } from '@hookform/resolvers/zod'
import { addDays } from 'date-fns'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button, Input, Select } from '@/shared/components/atoms'
import {
  DatePicker,
  FormField,
  Modal,
  NumberStepper,
  PhoneInputField,
  SwitchRow,
} from '@/shared/components/molecules'
import { useToday } from '@/shared/hooks/useToday'
import {
  ACCESS_LINK_TYPES,
  accessLinkSchema,
  INVITE_ROLES,
  PARTICIPANT_CAP,
  type AccessLinkForm,
  type AccessLinkType,
  type AccessLinkValues,
} from '@/shared/schema/accessLink.schema'
import { DEFAULT_PHONE_COUNTRY } from '@/shared/utils/phone'

const PERMISSIONS = ['hostApproval', 'microphone', 'camera', 'screenShare', 'chat'] as const

export interface CreateAccessLinkDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Rooms the link can open. */
  rooms: string[]
  /** Link types offered (default: the room links, private and guest). */
  types?: readonly AccessLinkType[]
  /** Members a passwordless link can sign in (`id` = membership id). */
  members?: { id: string; name: string }[]
  /** Called with the validated form (UI only: the server creates the real link). */
  onCreate?: (link: AccessLinkValues) => void
}

/** "Create access link" dialog — scoped link with expiry, cap and permissions. */
export function CreateAccessLinkDialog({
  open,
  onOpenChange,
  rooms,
  types = ['private', 'guest'],
  members = [],
  onCreate,
}: CreateAccessLinkDialogProps) {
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
      name: '',
      phone: '',
      country: DEFAULT_PHONE_COUNTRY,
      role: '',
      member: '',
    },
  })
  const type = useWatch({ control, name: 'type' })
  const roomLink = type === 'private' || type === 'guest'

  const error = (key: keyof AccessLinkForm) => {
    const message = errors[key]?.message
    return message ? t(message) : undefined
  }

  const close = () => {
    reset()
    onOpenChange(false)
  }

  const onSubmit = handleSubmit((values) => {
    // The resolver already validated the values, so `type` is one of ACCESS_LINK_TYPES.
    onCreate?.(values as AccessLinkValues)
    close()
  })

  return (
    <Modal
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      title={t('accessLink.title')}
      description={t('accessLink.description')}
      footer={
        <>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={close}>
            {t('common.cancel')}
          </Button>
          <Button size="md" className="px-4" type="submit" form="create-access-link">
            {t('accessLink.create')}
          </Button>
        </>
      }
    >
      <form id="create-access-link" onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid gap-6 sm:grid-cols-2">
          <FormField id="link-type" label={t('accessLink.type')} error={error('type')}>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select
                  id="link-type"
                  placeholder={t('accessLink.type')}
                  aria-invalid={!!errors.type}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={ACCESS_LINK_TYPES.filter((item) => types.includes(item)).map((item) => ({
                    value: item,
                    label: t(`accessLink.types.${item}`),
                  }))}
                />
              )}
            />
          </FormField>

          {roomLink && (
            <>
              <FormField id="link-room" label={t('accessLink.room')} error={error('room')}>
                <Controller
                  control={control}
                  name="room"
                  render={({ field }) => (
                    <Select
                      id="link-room"
                      placeholder={t('accessLink.room')}
                      aria-invalid={!!errors.room}
                      value={field.value}
                      onValueChange={field.onChange}
                      options={rooms.map((room) => ({ value: room, label: room }))}
                    />
                  )}
                />
              </FormField>
              <FormField id="link-expires" label={t('accessLink.expires')} error={error('expires')}>
                <Controller
                  control={control}
                  name="expires"
                  render={({ field }) => (
                    <DatePicker
                      id="link-expires"
                      appearance="field"
                      label={t('accessLink.expires')}
                      value={field.value}
                      onChange={field.onChange}
                      minDate={today}
                    />
                  )}
                />
              </FormField>
            </>
          )}

          {type === 'guest' && (
            <FormField id="link-cap" label={t('accessLink.cap')}>
              <Controller
                control={control}
                name="participantCap"
                render={({ field }) => (
                  <NumberStepper
                    id="link-cap"
                    value={field.value}
                    onChange={field.onChange}
                    min={PARTICIPANT_CAP.min}
                    max={PARTICIPANT_CAP.max}
                    decreaseLabel={t('accessLink.decrease')}
                    increaseLabel={t('accessLink.increase')}
                  />
                )}
              />
            </FormField>
          )}

          {type === 'invitation' && (
            <>
              <FormField id="link-name" label={t('accessLink.name')} error={error('name')}>
                <Controller
                  control={control}
                  name="name"
                  render={({ field }) => (
                    <Input id="link-name" aria-invalid={!!errors.name} {...field} />
                  )}
                />
              </FormField>
              <FormField id="link-role" label={t('accessLink.role')} error={error('role')}>
                <Controller
                  control={control}
                  name="role"
                  render={({ field }) => (
                    <Select
                      id="link-role"
                      placeholder={t('accessLink.role')}
                      aria-invalid={!!errors.role}
                      value={field.value}
                      onValueChange={field.onChange}
                      options={INVITE_ROLES.map((role) => ({
                        value: role,
                        label: t(role === 'admin' ? 'roles.org_admin' : `roles.${role}`),
                      }))}
                    />
                  )}
                />
              </FormField>
              <FormField
                id="link-phone"
                label={t('accessLink.phone')}
                error={error('phone')}
                className="sm:col-span-2"
              >
                <PhoneInputField
                  control={control}
                  name="phone"
                  countryName="country"
                  id="link-phone"
                />
              </FormField>
            </>
          )}

          {type === 'passwordless' && (
            <FormField id="link-member" label={t('accessLink.member')} error={error('member')}>
              <Controller
                control={control}
                name="member"
                render={({ field }) => (
                  <Select
                    id="link-member"
                    placeholder={t('accessLink.member')}
                    aria-invalid={!!errors.member}
                    value={field.value}
                    onValueChange={field.onChange}
                    options={members.map((member) => ({ value: member.id, label: member.name }))}
                  />
                )}
              />
            </FormField>
          )}
        </div>

        {type === 'guest' && (
          <ul className="flex flex-col">
            {PERMISSIONS.map((permission) => (
              <Controller
                key={permission}
                control={control}
                name={permission}
                render={({ field }) => (
                  <SwitchRow
                    id={`link-${permission}`}
                    label={t(`accessLink.permissions.${permission}`)}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            ))}
          </ul>
        )}
        {(type === 'invitation' || type === 'passwordless') && (
          <p className="text-body-3 text-fg-slate">{t(`accessLink.notes.${type}`)}</p>
        )}
      </form>
    </Modal>
  )
}
