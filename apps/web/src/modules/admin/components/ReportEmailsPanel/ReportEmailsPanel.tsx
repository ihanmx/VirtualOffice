import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Input, Select } from '@/shared/components/atoms'
import { Alert, FormField, Panel, StatusBadge } from '@/shared/components/molecules'
import type { ReportSettings } from '../../api/reports.api'
import { cn } from '@/shared/utils/cn'
import { useReportEmails } from '../../hooks/useReport'

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7]
const rowClass =
  'flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle py-3 last:border-b-0'

/** When the summaries go out (daily time, weekly day). Remounted when the saved values arrive. */
function SendTimeForm({
  settings,
  onSave,
  saving,
}: {
  settings: ReportSettings
  onSave: (value: ReportSettings) => void
  saving: boolean
}) {
  const { t, i18n } = useTranslation()
  const [time, setTime] = useState(settings.send_time.slice(0, 5))
  const [day, setDay] = useState(String(settings.weekly_day))
  // 2024-01-01 was a Monday: day 1…7 → its name.
  const dayName = (d: number) =>
    new Date(2024, 0, d).toLocaleDateString(i18n.language, { weekday: 'long' })

  return (
    <form
      className="flex flex-wrap items-end gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSave({ send_time: time, weekly_day: Number(day) })
      }}
    >
      <FormField id="report-time" label={t('admin.reports.emails.time')}>
        <Input
          id="report-time"
          type="time"
          value={time}
          onChange={(event) => setTime(event.target.value)}
        />
      </FormField>
      <FormField id="report-day" label={t('admin.reports.emails.weeklyDay')}>
        <Select
          id="report-day"
          value={day}
          onValueChange={setDay}
          options={WEEKDAYS.map((d) => ({ value: String(d), label: dayName(d) }))}
        />
      </FormField>
      <Button type="submit" size="md" className="px-4" loading={saving} disabled={!time}>
        {t('admin.reports.emails.save')}
      </Button>
    </form>
  )
}

/** Report emails (SRS §5.4): send time, who receives what, and the history of sent emails. */
export function ReportEmailsPanel() {
  const { t, i18n } = useTranslation()
  const { recipients, settings, deliveries, saveSettings, removeRecipient } = useReportEmails()
  const failed = saveSettings.error ?? removeRecipient.error
  const what = (r: { daily_summary?: boolean; weekly_summary?: boolean; alerts?: boolean }) =>
    [
      r.daily_summary && t('admin.reports.emails.daily'),
      r.weekly_summary && t('admin.reports.emails.weekly'),
      r.alerts && t('admin.reports.emails.alerts'),
    ]
      .filter(Boolean)
      .join(' · ')

  return (
    <Panel title={<span className="text-body-1">{t('admin.reports.emails.title')}</span>}>
      {failed && (
        <Alert tone="error" className="mb-4">
          {failed.message}
        </Alert>
      )}
      {saveSettings.isSuccess && (
        <Alert tone="success" className="mb-4">
          {t('admin.reports.emails.saved')}
        </Alert>
      )}
      {settings.data && (
        <SendTimeForm
          key={JSON.stringify(settings.data)}
          settings={settings.data}
          saving={saveSettings.isPending}
          onSave={(value) => saveSettings.mutate(value)}
        />
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <section>
          <h3 className="text-body-2 font-semibold text-fg-default">
            {t('admin.reports.emails.recipients')}
          </h3>
          {(recipients.data ?? []).length === 0 ? (
            <p className="mt-2 text-body-3 text-fg-muted">
              {t('admin.reports.emails.noRecipients')}
            </p>
          ) : (
            <ul className="mt-2">
              {(recipients.data ?? []).map((recipient) => {
                const removing =
                  removeRecipient.isPending && removeRecipient.variables === recipient.id
                return (
                  <li
                    key={recipient.id}
                    className={cn(rowClass, removing && 'animate-pulse motion-reduce:animate-none')}
                  >
                    <div className="min-w-0">
                      <p className="text-body-3 font-semibold break-all text-fg-default">
                        {recipient.email}
                      </p>
                      <p className="text-body-4 text-fg-muted">{what(recipient)}</p>
                    </div>
                    <Button
                      variant="neutral"
                      size="md"
                      className="border-line-strong px-4"
                      loading={removing}
                      disabled={removeRecipient.isPending}
                      onClick={() => removeRecipient.mutate(recipient.id)}
                    >
                      {t(
                        removing ? 'admin.reports.emails.removing' : 'admin.reports.emails.remove',
                      )}
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section>
          <h3 className="text-body-2 font-semibold text-fg-default">
            {t('admin.reports.emails.history')}
          </h3>
          {(deliveries.data ?? []).length === 0 ? (
            <p className="mt-2 text-body-3 text-fg-muted">{t('admin.reports.emails.noHistory')}</p>
          ) : (
            <ul className="mt-2">
              {(deliveries.data ?? []).map((delivery) => {
                const when = delivery.sent_at ?? delivery.created_at
                return (
                  <li key={delivery.id} className={rowClass}>
                    <div className="min-w-0">
                      <p className="text-body-3 font-semibold text-fg-default">
                        {t(`admin.reports.emails.kinds.${delivery.kind}`, {
                          defaultValue: delivery.kind ?? '',
                        })}
                        {(delivery.email ?? delivery.recipient?.email) &&
                          ` · ${delivery.email ?? delivery.recipient?.email}`}
                      </p>
                      <p className="text-body-4 text-fg-muted">
                        {[when && new Date(when).toLocaleString(i18n.language), delivery.error]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                    <StatusBadge
                      tone={
                        delivery.status === 'sent'
                          ? 'success'
                          : delivery.status === 'failed'
                            ? 'error'
                            : 'warning'
                      }
                    >
                      {t(`admin.reports.emails.status.${delivery.status}`, {
                        defaultValue: delivery.status ?? '',
                      })}
                    </StatusBadge>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </Panel>
  )
}
