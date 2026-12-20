import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button, Select, Textarea } from '@/shared/components/atoms'
import { FormField, Modal } from '@/shared/components/molecules'
import {
  inviteMembersSchema,
  splitLines,
  type InviteMembersForm,
} from '../../schema/inviteMembers.schema'
import { useTeams } from '../../hooks/useMembers'
import type { OrgMemberRole } from '../../types/admin.types'
import { ORG_ROLES, roleLabelKey } from '../../utils/admin.constants'

export interface InviteRequest {
  phones: string[]
  /** Team id; empty = no team. */
  teamId: string
  role: OrgMemberRole
}

export interface InviteMembersDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  organization: string
  /** Fix the role (Students page invites students only) and hide its picker. */
  role?: OrgMemberRole
  onInvite: (request: InviteRequest) => void
}

/** "Invite members": phone numbers (one per line) + optional team + role. Sends SMS invites. */
export function InviteMembersDialog({
  open,
  onOpenChange,
  organization,
  role,
  onInvite,
}: InviteMembersDialogProps) {
  const { t } = useTranslation()
  const teams = useTeams()
  const defaults: InviteMembersForm = { phones: '', team: '', role: role ?? '' }
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InviteMembersForm>({
    resolver: zodResolver(inviteMembersSchema),
    defaultValues: defaults,
  })

  const error = (key: keyof InviteMembersForm) => {
    const message = errors[key]?.message
    return message ? t(message) : undefined
  }

  const close = () => {
    reset(defaults)
    onOpenChange(false)
  }

  const submit = handleSubmit((values) => {
    onInvite({
      phones: splitLines(values.phones),
      teamId: values.team,
      role: values.role as OrgMemberRole,
    })
    close()
  })

  return (
    <Modal
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      title={t(role === 'student' ? 'admin.students.invite' : 'admin.members.inviteDialog.title')}
      description={t('admin.members.inviteDialog.description', { organization })}
      footer={
        <>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={close}>
            {t('common.close')}
          </Button>
          <Button size="md" className="px-4" type="submit" form="invite-members">
            {t('admin.members.inviteDialog.submit')}
          </Button>
        </>
      }
    >
      <form id="invite-members" noValidate onSubmit={submit} className="flex flex-col gap-6">
        <FormField
          id="invite-phones"
          label={t('admin.members.inviteDialog.phones')}
          error={error('phones')}
        >
          <Textarea
            id="invite-phones"
            rows={4}
            dir="ltr"
            inputMode="tel"
            placeholder={'+20 10 5555 0101\n+20 11 5555 0202'}
            aria-invalid={!!errors.phones}
            {...register('phones')}
          />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="invite-team"
            label={t('admin.members.inviteDialog.team')}
            error={error('team')}
          >
            <Controller
              control={control}
              name="team"
              render={({ field }) => (
                <Select
                  id="invite-team"
                  placeholder={t('admin.members.inviteDialog.team')}
                  aria-invalid={!!errors.team}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={(teams.data ?? []).map((team) => ({ value: team.id, label: team.name }))}
                />
              )}
            />
          </FormField>
          {!role && (
            <FormField
              id="invite-role"
              label={t('admin.members.inviteDialog.role')}
              error={error('role')}
            >
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <Select
                    id="invite-role"
                    placeholder={t('admin.members.inviteDialog.role')}
                    aria-invalid={!!errors.role}
                    value={field.value}
                    onValueChange={field.onChange}
                    options={ORG_ROLES.map((value) => ({ value, label: t(roleLabelKey(value)) }))}
                  />
                )}
              />
            </FormField>
          )}
        </div>
      </form>
    </Modal>
  )
}
