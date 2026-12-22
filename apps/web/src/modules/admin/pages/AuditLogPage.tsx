import { format } from 'date-fns'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Select } from '@/shared/components/atoms'
import { DatePicker, FormField } from '@/shared/components/molecules'
import { AuditLogView } from '@/shared/components/organisms'
import { useToday } from '@/shared/hooks/useToday'
import { useAuditLog } from '../hooks/useAuditLog'
import { useMemberships } from '../hooks/useMembers'

/** A Select can't have an empty value. */
const EVERYONE = 'everyone'
const ymd = (date: Date | undefined) => date && format(date, 'yyyy-MM-dd')

/** Audit log — source: docs/ui/02-admin-dashboard/Audit log.png. Append-only, read-only. */
export function AuditLogPage() {
  const { t } = useTranslation()
  const today = useToday()
  const [action, setAction] = useState<string>()
  const [actor, setActor] = useState<string>()
  const [from, setFrom] = useState<Date>()
  const [to, setTo] = useState<Date>()
  const log = useAuditLog({ action, actor_user_id: actor, from: ymd(from), to: ymd(to) })
  const memberships = useMemberships()
  const people = useMemo(
    () =>
      (memberships.data ?? [])
        .map(({ user }) => ({ value: user.id, label: user.name }))
        .toSorted((a, b) => a.label.localeCompare(b.label)),
    [memberships.data],
  )
  const filtered = !!(action || actor || from || to)

  const clear = () => {
    setAction(undefined)
    setActor(undefined)
    setFrom(undefined)
    setTo(undefined)
  }

  return (
    <AuditLogView
      title={t('admin.nav.auditLog')}
      log={log}
      action={action}
      onActionChange={setAction}
      filtered={filtered}
      filters={
        <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FormField id="audit-actor" label={t('admin.audit.person')}>
            <Select
              id="audit-actor"
              value={actor ?? EVERYONE}
              onValueChange={(value) => setActor(value === EVERYONE ? undefined : value)}
              options={[{ value: EVERYONE, label: t('admin.audit.everyone') }, ...people]}
            />
          </FormField>
          <FormField id="audit-from" label={t('admin.audit.from')}>
            <DatePicker
              id="audit-from"
              appearance="field"
              label={t('admin.audit.anyDate')}
              value={from}
              onChange={setFrom}
              maxDate={to ?? today}
            />
          </FormField>
          <FormField id="audit-to" label={t('admin.audit.to')}>
            <DatePicker
              id="audit-to"
              appearance="field"
              label={t('admin.audit.anyDate')}
              value={to}
              onChange={setTo}
              minDate={from}
              maxDate={today}
            />
          </FormField>
          {filtered && (
            <Button
              variant="neutral"
              className="justify-self-start border-line-strong px-4"
              onClick={clear}
            >
              {t('admin.audit.clear')}
            </Button>
          )}
        </div>
      }
    />
  )
}
