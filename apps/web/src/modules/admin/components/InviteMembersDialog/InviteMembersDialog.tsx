import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button, Input, Select, Textarea } from '@/shared/components/atoms'
import {
  Alert,
  FormField,
  Modal,
  PhoneInputField,
  SegmentedControl,
} from '@/shared/components/molecules'
import { DEFAULT_PHONE_COUNTRY, formatPhone, toE164 } from '@/shared/utils/phone'
import { showServerErrors } from '@/shared/utils/serverErrors'
import { addedText, MembersRefusedError, useMemberActions, useTeams } from '../../hooks/useMembers'
import {
  INVITE_MODES,
  inviteMembersSchema,
  MEMBER_NAME_MAX,
  readPeople,
  type InviteMembersForm,
} from '../../schema/inviteMembers.schema'
import type { OrgMemberRole } from '../../types/admin.types'
import { ORG_ROLES, roleLabelKey } from '../../utils/admin.constants'

export interface InviteMembersDialogProps {
  organization: string
  /** Fix the role (Students page invites students only) and hide its picker. */
  role?: OrgMemberRole
  onClose: () => void
}

/** API field → form field, for the server's validation messages. */
const FIELDS = { name: 'name', phone: 'phone', role: 'role' } as const

/**
 * Add one member (name and phone) or several (a list, one per line) with a role and an optional
 * team. Stays open with the server's reason when it refuses (already in the organization, no seats
 * left); a list keeps only the people who were refused. Mount only while open.
 */
export function InviteMembersDialog({ organization, role, onClose }: InviteMembersDialogProps) {
  const { t } = useTranslation()
  const teams = useTeams()
  const { invite } = useMemberActions()
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<InviteMembersForm>({
    resolver: zodResolver(inviteMembersSchema),
    defaultValues: {
      mode: 'one',
      name: '',
      country: DEFAULT_PHONE_COUNTRY,
      phone: '',
      people: '',
      team: '',
      role: role ?? '',
    },
  })

  const [mode, list] = useWatch({ control, name: ['mode', 'people'] })
  const several = mode === 'several'

  const message = (field: keyof InviteMembersForm) => {
    const text = errors[field]?.message
    // Ours are i18n keys; the server's are ready to show.
    return (
      text &&
      (errors[field]?.type === 'server'
        ? text
        : t(text, { lines: readPeople(list).badLines.join(', ') }))
    )
  }

  const submit = handleSubmit(async (values) => {
    const phone = toE164(values.country, values.phone)
    const people =
      values.mode === 'several'
        ? readPeople(values.people).people
        : phone
          ? [{ name: values.name, phone }]
          : []
    if (!people.length) return
    try {
      await invite.mutateAsync({
        people,
        role: values.role as OrgMemberRole,
        teamId: values.team,
      })
      onClose()
    } catch (error) {
      if (error instanceof MembersRefusedError) {
        // Those who were added leave the list, so trying again sends only the others.
        const left = error.refused.map(({ name, phone }) => `${name}, ${formatPhone(phone)}`)
        setValue('people', left.join('\n'))
        return
      }
      if (values.mode === 'several') return
      // Fields that have a place show their message; otherwise the alert below does.
      if (showServerErrors(error, setError, FIELDS)) invite.reset()
    }
  })

  return (
    <Modal
      open
      onOpenChange={(open) => !open && !invite.isPending && onClose()}
      title={t(role === 'student' ? 'admin.students.invite' : 'admin.members.invite')}
      description={t('admin.members.inviteDialog.description', { organization })}
      footer={
        <>
          <Button
            variant="neutral"
            size="md"
            className="border-line-strong px-4"
            disabled={invite.isPending}
            onClick={onClose}
          >
            {t('common.cancel')}
          </Button>
          <Button
            size="md"
            className="px-4"
            type="submit"
            form="invite-members"
            loading={invite.isPending}
          >
            {t(`admin.members.inviteDialog.${several ? 'submitSeveral' : 'submit'}`)}
          </Button>
        </>
      }
    >
      <form id="invite-members" noValidate onSubmit={submit}>
        <fieldset disabled={invite.isPending} className="grid gap-6 sm:grid-cols-2">
          <SegmentedControl
            label={t('admin.members.inviteDialog.mode')}
            value={mode}
            onChange={(next) => {
              setValue('mode', next)
              clearErrors()
              invite.reset()
            }}
            className="border border-line-strong sm:col-span-2"
            itemClassName="px-3 py-1.5 text-body-3"
            options={INVITE_MODES.map((value) => ({
              value,
              label: t(`admin.members.inviteDialog.modes.${value}`),
            }))}
          />
          {invite.error && (
            <Alert tone="error" className="sm:col-span-2">
              {invite.error instanceof MembersRefusedError ? (
                <>
                  {invite.error.addedCount > 0 && (
                    <p>{addedText(invite.error.addedCount, invite.error.teamFailed)}</p>
                  )}
                  <p>{t('admin.members.inviteDialog.refused')}</p>
                  <ul className="mt-2 list-disc ps-5">
                    {invite.error.refused.map(({ name, phone, reason }) => (
                      <li key={phone}>
                        {name}: {reason}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                invite.error.message
              )}
            </Alert>
          )}
          {several ? (
            <FormField
              id="invite-people"
              label={t('admin.members.inviteDialog.people')}
              hint={t('admin.members.inviteDialog.peopleHint')}
              error={message('people')}
              className="sm:col-span-2"
            >
              <Textarea
                id="invite-people"
                rows={5}
                dir="auto"
                aria-invalid={!!errors.people}
                {...register('people')}
              />
            </FormField>
          ) : (
            <>
              <FormField
                id="invite-name"
                label={t('accessLink.name')}
                error={message('name')}
                className="sm:col-span-2"
              >
                <Input
                  id="invite-name"
                  autoComplete="off"
                  maxLength={MEMBER_NAME_MAX}
                  aria-invalid={!!errors.name}
                  {...register('name')}
                />
              </FormField>
              <FormField
                id="invite-phone"
                label={t('accessLink.phone')}
                error={message('phone')}
                className="sm:col-span-2"
              >
                <PhoneInputField
                  control={control}
                  name="phone"
                  countryName="country"
                  id="invite-phone"
                />
              </FormField>
            </>
          )}
          {!role && (
            <FormField id="invite-role" label={t('accessLink.role')} error={message('role')}>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <Select
                    id="invite-role"
                    placeholder={t('accessLink.role')}
                    aria-invalid={!!errors.role}
                    value={field.value}
                    onValueChange={field.onChange}
                    options={ORG_ROLES.map((value) => ({ value, label: t(roleLabelKey(value)) }))}
                  />
                )}
              />
            </FormField>
          )}
          <FormField id="invite-team" label={t('admin.members.inviteDialog.team')}>
            <Controller
              control={control}
              name="team"
              render={({ field }) => (
                <Select
                  id="invite-team"
                  placeholder={t('admin.teams.none')}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={(teams.data ?? []).map((team) => ({ value: team.id, label: team.name }))}
                />
              )}
            />
          </FormField>
        </fieldset>
      </form>
    </Modal>
  )
}
