import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button, Input, Select } from '@/shared/components/atoms'
import { FormField, Modal } from '@/shared/components/molecules'
import { roomSchema, type RoomForm } from '../../schema/room.schema'
import type { RoomAccess } from '../../types/admin.types'
import { ROOM_ACCESS } from '../../utils/rooms'

export interface NewRoomDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Free areas of the layout (where the room is drawn). */
  areas: { id: string; name: string }[]
  onCreate: (room: { area: string; name: string; access: RoomAccess }) => void
}

const DEFAULTS: RoomForm = { area: '', name: '', access: '' }

/** "New room": a free area of the layout, name + privacy. It appears on the office map at once. */
export function NewRoomDialog({ open, onOpenChange, areas, onCreate }: NewRoomDialogProps) {
  const { t } = useTranslation()
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoomForm>({ resolver: zodResolver(roomSchema), defaultValues: DEFAULTS })

  const error = (key: keyof RoomForm) => {
    const message = errors[key]?.message
    return message ? t(message) : undefined
  }

  const close = () => {
    reset(DEFAULTS)
    onOpenChange(false)
  }

  const submit = handleSubmit((values) => {
    onCreate({ area: values.area, name: values.name.trim(), access: values.access as RoomAccess })
    close()
  })

  return (
    <Modal
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      title={t('admin.rooms.new')}
      description={t('admin.rooms.newDescription')}
      footer={
        <>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={close}>
            {t('common.cancel')}
          </Button>
          <Button size="md" className="px-4" type="submit" form="new-room">
            {t('admin.rooms.create')}
          </Button>
        </>
      }
    >
      <form id="new-room" noValidate onSubmit={submit} className="flex flex-col gap-6">
        <FormField id="room-area" label={t('admin.rooms.area')} error={error('area')}>
          <Controller
            control={control}
            name="area"
            render={({ field }) => (
              <Select
                id="room-area"
                placeholder={t('admin.rooms.area')}
                aria-invalid={!!errors.area}
                value={field.value}
                onValueChange={field.onChange}
                options={areas.map((area) => ({ value: area.id, label: area.name }))}
              />
            )}
          />
        </FormField>
        <FormField id="room-name" label={t('admin.rooms.name')} error={error('name')}>
          <Input
            id="room-name"
            autoComplete="off"
            placeholder="Studio B"
            aria-invalid={!!errors.name}
            {...register('name')}
          />
        </FormField>
        <FormField id="room-access" label={t('admin.rooms.privacy')} error={error('access')}>
          <Controller
            control={control}
            name="access"
            render={({ field }) => (
              <Select
                id="room-access"
                placeholder={t('admin.rooms.privacy')}
                aria-invalid={!!errors.access}
                value={field.value}
                onValueChange={field.onChange}
                options={ROOM_ACCESS.map((value) => ({
                  value,
                  label: t(`admin.rooms.access.${value}`),
                }))}
              />
            )}
          />
        </FormField>
      </form>
    </Modal>
  )
}
