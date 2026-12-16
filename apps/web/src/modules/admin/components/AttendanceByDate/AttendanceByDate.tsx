import { CalendarDays, Phone } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar, Button } from '@/shared/components/atoms'
import { Panel, SegmentedControl } from '@/shared/components/molecules'
import { formatLongDate } from '@/shared/utils/greeting'
import type { ContactRow, DayFilter } from '../../types/admin.types'
import { adminMock } from '../../utils/admin.mock'

function ContactList({ title, rows }: { title: string; rows: ContactRow[] }) {
  const { t } = useTranslation()
  return (
    <div className="rounded-12 border border-line-strong p-3">
      <div className="flex items-center justify-between rounded-8 bg-warning-subtle px-3 py-2">
        <h3 className="text-body-1 font-semibold text-fg-default">{title}</h3>
        <span className="text-body-4 font-semibold text-fg-default">
          {t('admin.overview.byDate.mobile')}
        </span>
      </div>
      <ul className="mt-2 flex flex-col gap-2">
        {rows.map((row) => (
          <li key={row.name} className="flex items-center justify-between gap-3 px-1 py-1">
            <span className="flex items-center gap-2 text-body-3 text-fg-default">
              <Avatar name={row.name} tone={row.tone} size="md" />
              {row.name}
            </span>
            <a
              href={`tel:${row.phone.replaceAll(' ', '')}`}
              dir="ltr"
              className="flex items-center gap-2 text-body-3 text-fg-primary hover:text-fg-link-hover"
            >
              <Phone aria-hidden="true" className="size-4 text-fg-default" />
              {row.phone}
            </a>
          </li>
        ))}
        {rows.length === 0 && (
          <li className="px-1 py-2 text-body-3 text-fg-muted">{t('admin.overview.byDate.none')}</li>
        )}
      </ul>
    </div>
  )
}

/** Late / absent people for a day, with their phone numbers. Mock data per day. */
export function AttendanceByDate() {
  const { t, i18n } = useTranslation()
  const [day, setDay] = useState<DayFilter>('today')
  const [date, setDate] = useState(() => new Date())
  const picker = useRef<HTMLInputElement>(null)

  const selectDay = (value: DayFilter) => {
    setDay(value)
    const next = new Date()
    if (value === 'yesterday') next.setDate(next.getDate() - 1)
    setDate(next)
  }

  const data = adminMock.attendanceByDate[day]

  return (
    <Panel
      title={t('admin.overview.byDate.title')}
      subtitle={formatLongDate(date, i18n.language)}
      action={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            variant="muted"
            label={t('admin.overview.byDate.title')}
            value={day}
            onChange={selectDay}
            options={[
              { value: 'today', label: t('admin.overview.byDate.today') },
              { value: 'yesterday', label: t('admin.overview.byDate.yesterday') },
            ]}
          />
          <Button variant="outline" size="md" onClick={() => picker.current?.showPicker()}>
            <CalendarDays aria-hidden="true" />
            {t('admin.overview.byDate.pick')}
          </Button>
          <input
            ref={picker}
            type="date"
            tabIndex={-1}
            aria-hidden="true"
            className="sr-only"
            onChange={(event) => {
              if (!event.target.valueAsDate) return
              setDate(event.target.valueAsDate)
              setDay('yesterday') // mock: any past date shows the "yesterday" sample
            }}
          />
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <ContactList title={t('admin.overview.stats.late')} rows={data.late} />
        <ContactList title={t('admin.overview.stats.absent')} rows={data.absent} />
      </div>
      <p className="mt-6 text-body-4 text-fg-default">{t('admin.overview.byDate.sample')}</p>
    </Panel>
  )
}
