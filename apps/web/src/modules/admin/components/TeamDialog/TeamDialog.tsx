import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/services/api'
import { Button, Input } from '@/shared/components/atoms'
import { Alert, FormField, Modal } from '@/shared/components/molecules'
import { TEAM_NAME_MAX, teamSchema, type TeamForm } from '../../schema/team.schema'
import type { TeamMember } from '../../types/admin.types'
import { MemberPicker } from '../MemberPicker'

export interface TeamDialogProps {
  mode: 'create' | 'edit'
  initial: TeamForm
  people: TeamMember[]
  /** Names of the other teams: a name is used once per organization. */
  takenNames: string[]
  /** Why the last try failed: the dialog is open again with what was typed. */
  failure?: Error
  onClose: () => void
  onSave: (values: TeamForm) => void
}

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/** Create or edit a team: name and members. Mount only while open. */
export function TeamDialog({
  mode,
  initial,
  people,
  takenNames,
  failure,
  onClose,
  onSave,
}: TeamDialogProps) {
  const { t } = useTranslation()
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<TeamForm>({ resolver: zodResolver(teamSchema), defaultValues: initial })
  const name = useWatch({ control, name: 'name' })

  const refusedName = failure instanceof ApiError ? failure.fieldError('name') : undefined
  const nameError = errors.name?.message
    ? t(errors.name.message)
    : // The server's answer is about the name that was sent, not a new one.
      name === initial.name
      ? refusedName
      : undefined

  const submit = handleSubmit((values) => {
    if (takenNames.some((taken) => sameName(taken, values.name))) {
      setError('name', { message: 'admin.teams.errors.nameTaken' }, { shouldFocus: true })
      return
    }
    onSave(values)
  })

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={t(mode === 'create' ? 'admin.teams.new' : 'admin.teams.editTitle')}
      description={t('admin.teams.dialogDescription')}
      footer={
        <>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button size="md" className="px-4" type="submit" form="team-form">
            {t(mode === 'create' ? 'admin.teams.create' : 'admin.teams.save')}
          </Button>
        </>
      }
    >
      <form id="team-form" noValidate onSubmit={submit} className="flex flex-col gap-6">
        {failure && !refusedName && <Alert tone="error">{failure.message}</Alert>}
        <FormField id="team-name" label={t('admin.teams.name')} error={nameError}>
          <Input
            id="team-name"
            autoComplete="off"
            maxLength={TEAM_NAME_MAX}
            placeholder={t('admin.teams.namePlaceholder')}
            aria-invalid={!!nameError}
            {...register('name')}
          />
        </FormField>
        <FormField id="team-members" label={t('admin.teams.membersLabel')}>
          <Controller
            control={control}
            name="memberIds"
            render={({ field }) => (
              <MemberPicker
                id="team-members"
                people={people}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </FormField>
      </form>
    </Modal>
  )
}
