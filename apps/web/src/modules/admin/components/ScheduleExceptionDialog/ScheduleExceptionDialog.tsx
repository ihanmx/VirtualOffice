import { format } from 'date-fns'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Select, Textarea } from '@/shared/components/atoms'
import { DatePicker, FormField, Modal } from '@/shared/components/molecules'
import type { CreateExceptionRequest } from '../../api/schedules.api'
import { useMemberships } from '../../hooks/useMembers'

type Kind = CreateExceptionRequest['kind']
const KINDS: Kind[] = ['holiday', 'leave', 'absence']

export interface ScheduleExceptionDialogProps {
  onClose: () => void
  onSave: (body: CreateExceptionRequest) => void
  saving: boolean
}

/**
 * Add an exception: an organization-wide holiday, or leave / an approved absence for one member.
 * Sessions on those days become "Excused". Mount only while open.
 */
export function ScheduleExceptionDialog({ onClose, onSave, saving }: ScheduleExceptionDialogProps) {
  const { t, i18n } = useTranslation()
  const memberships = useMemberships()
  const [kind, setKind] = useState<Kind>('holiday')
  const [member, setMember] = useState('')
  const [starts, setStarts] = useState<Date>()
  const [ends, setEnds] = useState<Date>()
  const [reason, setReason] = useState('')
  const holiday = kind === 'holiday'
  const valid = !!starts && !!ends && ends >= starts && (holiday || !!member)
  const day = (date?: Date) => (date ? date.toLocaleDateString(i18n.language) : '')

  const submit = () => {
    if (!valid) return
    onSave({
      kind,
      membership_id: holiday ? null : member,
      starts_on: format(starts, 'yyyy-MM-dd'),
      ends_on: format(ends, 'yyyy-MM-dd'),
      reason: reason.trim() || null,
    })
  }

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={t('admin.schedules.exceptions.add')}
      description={t('admin.schedules.exceptions.description')}
      footer={
        <>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button size="md" className="px-4" loading={saving} disabled={!valid} onClick={submit}>
            {t('admin.schedules.exceptions.save')}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <FormField id="exception-kind" label={t('admin.schedules.exceptions.kind')}>
          <Select
            id="exception-kind"
            value={kind}
            onValueChange={(value) => setKind(value as Kind)}
            options={KINDS.map((value) => ({
              value,
              label: t(`admin.schedules.exceptions.kinds.${value}`),
            }))}
          />
        </FormField>
        {!holiday && (
          <FormField id="exception-member" label={t('admin.schedules.exceptions.member')}>
            <Select
              id="exception-member"
              placeholder={t('admin.schedules.exceptions.member')}
              value={member}
              onValueChange={setMember}
              options={(memberships.data ?? [])
                .filter((m) => m.status === 'active' && m.role !== 'admin')
                .map((m) => ({ value: m.id, label: `${m.user.name} · ${t(`roles.${m.role}`)}` }))}
            />
          </FormField>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="exception-from" label={t('admin.schedules.exceptions.from')}>
            <DatePicker
              id="exception-from"
              appearance="field"
              label={day(starts) || t('admin.schedules.exceptions.pick')}
              value={starts}
              onChange={setStarts}
            />
          </FormField>
          <FormField id="exception-to" label={t('admin.schedules.exceptions.to')}>
            <DatePicker
              id="exception-to"
              appearance="field"
              label={day(ends) || t('admin.schedules.exceptions.pick')}
              value={ends}
              minDate={starts}
              onChange={setEnds}
            />
          </FormField>
        </div>
        <FormField id="exception-reason" label={t('admin.schedules.exceptions.reason')}>
          <Textarea
            id="exception-reason"
            maxLength={500}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </FormField>
      </div>
    </Modal>
  )
}
