import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Select } from '@/shared/components/atoms'
import { ConfirmDialog, FormField, NumberStepper, ReasonField } from '@/shared/components/molecules'
import { SUPPORT_HOURS_MAX } from '../../api/supportAccess.api'
import { useOrganizations } from '../../hooks/useOrganizations'
import { useSupportAccessActions } from '../../hooks/useSupportAccess'

export interface RequestAccessDialogProps {
  /** The company to ask; null lets the admin pick an active one. */
  organizationId: string | null
  onClose: () => void
}

function OrganizationSelect(props: {
  value: string
  onChange: (id: string) => void
  error?: string
}) {
  const { t } = useTranslation()
  const active = useOrganizations('active')
  return (
    <FormField
      id="support-organization"
      label={t('supportAccess.request.organization')}
      error={props.error ?? active.error?.message}
      hint={active.data?.length === 0 ? t('platform.empty.active') : undefined}
    >
      <Select
        id="support-organization"
        value={props.value}
        onValueChange={props.onChange}
        disabled={!active.data?.length}
        placeholder={t(active.isPending ? 'common.loading' : 'auth.register.select')}
        aria-invalid={!!props.error}
        options={(active.data ?? []).map(({ id, name }) => ({ value: id, label: name }))}
      />
    </FormField>
  )
}

/** Ask a company to let platform admins look into it, for a limited time. Mount while open. */
export function RequestAccessDialog({ organizationId, onClose }: RequestAccessDialogProps) {
  const { t } = useTranslation()
  const { request } = useSupportAccessActions()
  const [picked, setPicked] = useState('')
  const [reason, setReason] = useState('')
  const [hours, setHours] = useState(4)
  const [submitted, setSubmitted] = useState(false)
  const target = organizationId ?? picked

  const onConfirm = () => {
    setSubmitted(true)
    if (!target || !reason.trim()) return
    request.mutate({ organizationId: target, reason: reason.trim(), hours }, { onSuccess: onClose })
  }

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      closeOnConfirm={false}
      pending={request.isPending}
      error={request.error?.message}
      title={t('supportAccess.request.title')}
      description={t('supportAccess.request.description')}
      confirmLabel={t('supportAccess.request.submit')}
      onConfirm={onConfirm}
    >
      {organizationId === null && (
        <OrganizationSelect
          value={picked}
          onChange={setPicked}
          error={submitted && !picked ? t('supportAccess.request.organizationRequired') : undefined}
        />
      )}
      <ReasonField
        id="support-reason"
        label={t('platform.reason')}
        value={reason}
        onChange={setReason}
        disabled={request.isPending}
        error={submitted && !reason.trim() ? t('supportAccess.request.reasonRequired') : undefined}
      />
      <FormField
        id="support-hours"
        label={t('supportAccess.request.hours')}
        hint={t('supportAccess.request.hoursHint', { count: SUPPORT_HOURS_MAX })}
      >
        <NumberStepper
          id="support-hours"
          value={hours}
          onChange={setHours}
          min={1}
          max={SUPPORT_HOURS_MAX}
          decreaseLabel={t('supportAccess.request.fewer')}
          increaseLabel={t('supportAccess.request.more')}
        />
      </FormField>
    </ConfirmDialog>
  )
}
